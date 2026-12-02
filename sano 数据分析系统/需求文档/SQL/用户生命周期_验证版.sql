-- SANO 用户生命周期验证版 / MySQL 8.0
-- 在同一连接按顺序执行整个文件；只读取业务表，不创建表或修改业务数据。
-- 参数只在此处修改，所有日历、安装、注册、活跃范围共用同一日期输入。
-- 基于用户已实测的按用户聚合优化逻辑，保留全部阶段和登录人数。
-- 未到期返回NULL；仅返回基础计数和精确美元金额字符串，不返回比率或人均金额。
-- asOfLoginCount：所选注册批次在统计截止日当天打开过App的去重人数。
SET @sano_day_start = 20260808;
SET @sano_day_end = 20261201;
SET @sano_as_of_day = 20261201; -- 默认演示截止日；统计今天可改为CAST(DATE_FORMAT(CURDATE(),'%Y%m%d') AS UNSIGNED)
SET @sano_country = NULL; -- NULL/空字符串=全部，否则实际国家代码
SET @sano_sex = NULL; -- NULL=全部，0未知/1男/2女
SET @sano_source = NULL; -- NULL=全部，1广告/2邀请/3自然量
SET @sano_ad_channel = NULL; -- NULL/空字符串=全部，例如'FB'
SET @sano_ad_account = NULL; -- NULL/空字符串=全部，否则具体账户

SET @sano_explain_analyze = 0; -- 0返回数据；1返回EXPLAIN ANALYZE实际执行计划（MySQL 8.0.18+）

-- 与程序版一致：只拼接已选择的筛选条件，空筛选不生成可选OR。
-- 拼接内容均为固定SQL片段，筛选值仍通过本连接变量引用，不作为SQL文本拼入。
-- 改参后需重新执行顶部SET、以下CONCAT和PREPARE/EXECUTE，不要只执行EXECUTE。
SET @sano_query = CONCAT(
    IF(@sano_explain_analyze = 1, 'EXPLAIN ANALYZE ', ''),
    'WITH RECURSIVE
cal AS (
    SELECT STR_TO_DATE(CAST(@sano_day_start AS CHAR), ''%Y%m%d'') AS d
    WHERE @sano_day_start <= LEAST(@sano_day_end, @sano_as_of_day)
      AND DATEDIFF(STR_TO_DATE(CAST(LEAST(@sano_day_end, @sano_as_of_day) AS CHAR), ''%Y%m%d''),
                   STR_TO_DATE(CAST(@sano_day_start AS CHAR), ''%Y%m%d'')) < 1000
      AND @sano_as_of_day <= CAST(DATE_FORMAT(CURDATE(), ''%Y%m%d'') AS UNSIGNED)
      AND (@sano_source IS NULL OR @sano_source IN (1,2,3))
    UNION ALL
    SELECT DATE_ADD(c.d, INTERVAL 1 DAY)
    FROM cal c WHERE c.d < STR_TO_DATE(CAST(LEAST(@sano_day_end, @sano_as_of_day) AS CHAR), ''%Y%m%d'')
),
inst AS (
    SELECT i.day_int AS dayInt, COUNT(*) AS install
    FROM sano_user_install i
    WHERE i.day_int BETWEEN @sano_day_start AND LEAST(@sano_day_end, @sano_as_of_day)
    ',
    IF(NULLIF(TRIM(@sano_ad_channel), '') IS NOT NULL, '
      AND i.ad_channel = TRIM(@sano_ad_channel)
    ', ''),
    '
    ',
    IF(NULLIF(TRIM(@sano_ad_account), '') IS NOT NULL, '
      AND i.ad_account = TRIM(@sano_ad_account)
    ', ''),
    '

    GROUP BY i.day_int
),
reg AS (
    SELECT
        r.user_id, r.day_int AS reg_day,
        STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d'') AS reg_date,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 0 DAY), ''%Y%m%d'') AS UNSIGNED) AS d0,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 1 DAY), ''%Y%m%d'') AS UNSIGNED) AS d1,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 3 DAY), ''%Y%m%d'') AS UNSIGNED) AS d3,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 7 DAY), ''%Y%m%d'') AS UNSIGNED) AS d7,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 14 DAY), ''%Y%m%d'') AS UNSIGNED) AS d14,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 30 DAY), ''%Y%m%d'') AS UNSIGNED) AS d30,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 60 DAY), ''%Y%m%d'') AS UNSIGNED) AS d60,
        CAST(DATE_FORMAT(DATE_ADD(STR_TO_DATE(CAST(r.day_int AS CHAR), ''%Y%m%d''), INTERVAL 90 DAY), ''%Y%m%d'') AS UNSIGNED) AS d90
    FROM sano_user_register r
    WHERE r.day_int BETWEEN @sano_day_start AND LEAST(@sano_day_end, @sano_as_of_day)
    ',
    IF(NULLIF(TRIM(@sano_country), '') IS NOT NULL, '
      AND r.country_code = TRIM(@sano_country)
    ', ''),
    '
    ',
    IF(@sano_sex IS NOT NULL, '
      AND r.sex = @sano_sex
    ', ''),
    '
    ',
    IF(@sano_source IS NOT NULL, '
      AND r.source_code = @sano_source
    ', ''),
    '
    ',
    IF(NULLIF(TRIM(@sano_ad_channel), '') IS NOT NULL, '
      AND r.ad_channel = TRIM(@sano_ad_channel)
    ', ''),
    '
    ',
    IF(NULLIF(TRIM(@sano_ad_account), '') IS NOT NULL, '
      AND r.ad_account = TRIM(@sano_ad_account)
    ', ''),
    '

),
user_days AS (
    SELECT
        r.reg_day, r.user_id, a.day_int AS active_day,
        r.d0,
        r.d1,
        r.d3,
        r.d7,
        r.d14,
        r.d30,
        r.d60,
        r.d90,
        COALESCE(a.recharge_apple_coin, 0)
      + COALESCE(a.recharge_google_coin, 0)
      + COALESCE(a.recharge_third_coin, 0)
      + CAST(COALESCE(a.recharge_seller_coin, 0) AS DECIMAL(32,0)) * CAST(0.0001 AS DECIMAL(5,4)) AS amount_usd
    FROM reg r
    LEFT JOIN sano_user_active a
      ON a.user_id = r.user_id
     AND a.day_int BETWEEN r.reg_day AND @sano_as_of_day
     AND a.day_int >= @sano_day_start
),
per_user AS (
    SELECT
        reg_day AS dayInt, user_id,
        MAX(CASE WHEN active_day = @sano_as_of_day THEN 1 ELSE 0 END) AS as_of_login,
        MIN(CASE WHEN amount_usd > 0 THEN active_day END) AS first_pay_day,
        SUM(amount_usd) AS total_amt,
        MAX(CASE WHEN active_day = d0 THEN 1 ELSE 0 END) AS keep0,
        SUM(CASE WHEN active_day <= d0 THEN amount_usd ELSE 0 END) AS amt0,
        MAX(CASE WHEN active_day = d1 THEN 1 ELSE 0 END) AS keep1,
        SUM(CASE WHEN active_day <= d1 THEN amount_usd ELSE 0 END) AS amt1,
        MAX(CASE WHEN active_day = d3 THEN 1 ELSE 0 END) AS keep3,
        SUM(CASE WHEN active_day <= d3 THEN amount_usd ELSE 0 END) AS amt3,
        MAX(CASE WHEN active_day = d7 THEN 1 ELSE 0 END) AS keep7,
        SUM(CASE WHEN active_day <= d7 THEN amount_usd ELSE 0 END) AS amt7,
        MAX(CASE WHEN active_day = d14 THEN 1 ELSE 0 END) AS keep14,
        SUM(CASE WHEN active_day <= d14 THEN amount_usd ELSE 0 END) AS amt14,
        MAX(CASE WHEN active_day = d30 THEN 1 ELSE 0 END) AS keep30,
        SUM(CASE WHEN active_day <= d30 THEN amount_usd ELSE 0 END) AS amt30,
        MAX(CASE WHEN active_day = d60 THEN 1 ELSE 0 END) AS keep60,
        SUM(CASE WHEN active_day <= d60 THEN amount_usd ELSE 0 END) AS amt60,
        MAX(CASE WHEN active_day = d90 THEN 1 ELSE 0 END) AS keep90,
        SUM(CASE WHEN active_day <= d90 THEN amount_usd ELSE 0 END) AS amt90
    FROM user_days
    GROUP BY reg_day, user_id
),
user_summary AS (
    SELECT per_user.*,
        DATEDIFF(STR_TO_DATE(CAST(first_pay_day AS CHAR), ''%Y%m%d''),
                 STR_TO_DATE(CAST(dayInt AS CHAR), ''%Y%m%d'')) AS first_pay_age
    FROM per_user
),
m AS (
    SELECT
        dayInt, COUNT(*) AS registered,
        SUM(as_of_login) AS as_of_login,
        SUM(CASE WHEN first_pay_day IS NOT NULL THEN 1 ELSE 0 END) AS total_pay,
        SUM(total_amt) AS total_amt,
        SUM(keep0) AS day0_keep,
        SUM(CASE WHEN first_pay_age <= 0 THEN 1 ELSE 0 END) AS day0_pay,
        SUM(amt0) AS day0_amt,
        SUM(keep1) AS day1_keep,
        SUM(CASE WHEN first_pay_age <= 1 THEN 1 ELSE 0 END) AS day1_pay,
        SUM(amt1) AS day1_amt,
        SUM(keep3) AS day3_keep,
        SUM(CASE WHEN first_pay_age <= 3 THEN 1 ELSE 0 END) AS day3_pay,
        SUM(amt3) AS day3_amt,
        SUM(keep7) AS day7_keep,
        SUM(CASE WHEN first_pay_age <= 7 THEN 1 ELSE 0 END) AS day7_pay,
        SUM(amt7) AS day7_amt,
        SUM(keep14) AS day14_keep,
        SUM(CASE WHEN first_pay_age <= 14 THEN 1 ELSE 0 END) AS day14_pay,
        SUM(amt14) AS day14_amt,
        SUM(keep30) AS day30_keep,
        SUM(CASE WHEN first_pay_age <= 30 THEN 1 ELSE 0 END) AS day30_pay,
        SUM(amt30) AS day30_amt,
        SUM(keep60) AS day60_keep,
        SUM(CASE WHEN first_pay_age <= 60 THEN 1 ELSE 0 END) AS day60_pay,
        SUM(amt60) AS day60_amt,
        SUM(keep90) AS day90_keep,
        SUM(CASE WHEN first_pay_age <= 90 THEN 1 ELSE 0 END) AS day90_pay,
        SUM(amt90) AS day90_amt
    FROM user_summary
    GROUP BY dayInt
),
cohort AS (
    SELECT CAST(DATE_FORMAT(c.d, ''%Y%m%d'') AS UNSIGNED) AS cohort_day,
           DATEDIFF(STR_TO_DATE(CAST(@sano_as_of_day AS CHAR), ''%Y%m%d''), c.d) AS age_days,
           COALESCE(i.install, 0) AS install, m.*
    FROM cal c
    LEFT JOIN inst i ON i.dayInt = CAST(DATE_FORMAT(c.d, ''%Y%m%d'') AS UNSIGNED)
    LEFT JOIN m ON m.dayInt = CAST(DATE_FORMAT(c.d, ''%Y%m%d'') AS UNSIGNED)
)
SELECT
    c.cohort_day AS dayInt,
    @sano_as_of_day AS asOfDay,
    c.age_days AS ageDays,
    c.install,
    COALESCE(c.registered, 0) AS `register`,
    COALESCE(c.as_of_login, 0) AS asOfLoginCount,
    ''日期、广告渠道、广告账户'' AS installFilterScope,
    CASE WHEN NULLIF(TRIM(@sano_country), '''') IS NULL AND @sano_sex IS NULL AND @sano_source IS NULL THEN 1 ELSE 0 END AS installRegRateApplicable,
    CASE WHEN NOT (NULLIF(TRIM(@sano_country), '''') IS NULL AND @sano_sex IS NULL AND @sano_source IS NULL) THEN ''scope_mismatch'' WHEN c.install = 0 THEN ''no_installs'' ELSE ''available'' END AS installRegRateStatus,
    COALESCE(c.total_pay, 0) AS totalRechargeCount,
    CAST(COALESCE(c.total_amt, 0) AS CHAR) AS totalRechargeAmount,
    CASE WHEN c.age_days >= 0 THEN COALESCE(c.day0_keep, 0) ELSE NULL END AS day0LoginCount,
    CASE WHEN c.age_days >= 0 THEN COALESCE(c.day0_pay, 0) ELSE NULL END AS day0Recharge,
    CASE WHEN c.age_days >= 0 THEN CAST(COALESCE(c.day0_amt, 0) AS CHAR) ELSE NULL END AS day0RechargeAmount,
    CASE WHEN c.age_days >= 1 THEN COALESCE(c.day1_keep, 0) ELSE NULL END AS day1LoginCount,
    CASE WHEN c.age_days >= 1 THEN COALESCE(c.day1_pay, 0) ELSE NULL END AS day1Recharge,
    CASE WHEN c.age_days >= 1 THEN CAST(COALESCE(c.day1_amt, 0) AS CHAR) ELSE NULL END AS day1RechargeAmount,
    CASE WHEN c.age_days >= 3 THEN COALESCE(c.day3_keep, 0) ELSE NULL END AS day3LoginCount,
    CASE WHEN c.age_days >= 3 THEN COALESCE(c.day3_pay, 0) ELSE NULL END AS day3Recharge,
    CASE WHEN c.age_days >= 3 THEN CAST(COALESCE(c.day3_amt, 0) AS CHAR) ELSE NULL END AS day3RechargeAmount,
    CASE WHEN c.age_days >= 7 THEN COALESCE(c.day7_keep, 0) ELSE NULL END AS day7LoginCount,
    CASE WHEN c.age_days >= 7 THEN COALESCE(c.day7_pay, 0) ELSE NULL END AS day7Recharge,
    CASE WHEN c.age_days >= 7 THEN CAST(COALESCE(c.day7_amt, 0) AS CHAR) ELSE NULL END AS day7RechargeAmount,
    CASE WHEN c.age_days >= 14 THEN COALESCE(c.day14_keep, 0) ELSE NULL END AS day14LoginCount,
    CASE WHEN c.age_days >= 14 THEN COALESCE(c.day14_pay, 0) ELSE NULL END AS day14Recharge,
    CASE WHEN c.age_days >= 14 THEN CAST(COALESCE(c.day14_amt, 0) AS CHAR) ELSE NULL END AS day14RechargeAmount,
    CASE WHEN c.age_days >= 30 THEN COALESCE(c.day30_keep, 0) ELSE NULL END AS day30LoginCount,
    CASE WHEN c.age_days >= 30 THEN COALESCE(c.day30_pay, 0) ELSE NULL END AS day30Recharge,
    CASE WHEN c.age_days >= 30 THEN CAST(COALESCE(c.day30_amt, 0) AS CHAR) ELSE NULL END AS day30RechargeAmount,
    CASE WHEN c.age_days >= 60 THEN COALESCE(c.day60_keep, 0) ELSE NULL END AS day60LoginCount,
    CASE WHEN c.age_days >= 60 THEN COALESCE(c.day60_pay, 0) ELSE NULL END AS day60Recharge,
    CASE WHEN c.age_days >= 60 THEN CAST(COALESCE(c.day60_amt, 0) AS CHAR) ELSE NULL END AS day60RechargeAmount,
    CASE WHEN c.age_days >= 90 THEN COALESCE(c.day90_keep, 0) ELSE NULL END AS day90LoginCount,
    CASE WHEN c.age_days >= 90 THEN COALESCE(c.day90_pay, 0) ELSE NULL END AS day90Recharge,
    CASE WHEN c.age_days >= 90 THEN CAST(COALESCE(c.day90_amt, 0) AS CHAR) ELSE NULL END AS day90RechargeAmount
FROM cohort c
ORDER BY c.cohort_day DESC'
);

PREPARE sano_lifecycle_query FROM @sano_query;
EXECUTE sano_lifecycle_query;
DEALLOCATE PREPARE sano_lifecycle_query;

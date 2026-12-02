-- SANO 用户生命周期验证版 V1.1 / MySQL 8.0.18+
-- 在第一轮基础上，将8个阶段和统计日共9个登录标记合并为一个整数。
-- 只读业务表；同一连接执行整段；改参后重新执行整个文件。
SET @sano_day_start = 20260808;
SET @sano_day_end = 20261201;
SET @sano_as_of_day = 20261201;
SET @sano_country = NULL;
SET @sano_sex = NULL;
SET @sano_source = NULL;
SET @sano_ad_channel = NULL;
SET @sano_ad_account = NULL;
SET @sano_explain_analyze = 0; -- 0数据；1实际执行计划

SET @sano_effective_end = LEAST(@sano_day_end, @sano_as_of_day);
SET @sano_start_date = STR_TO_DATE(CAST(@sano_day_start AS CHAR), '%Y%m%d');
SET @sano_end_date = STR_TO_DATE(CAST(@sano_effective_end AS CHAR), '%Y%m%d');
SET @sano_as_of_date = STR_TO_DATE(CAST(@sano_as_of_day AS CHAR), '%Y%m%d');
SET @sano_max_age = DATEDIFF(@sano_as_of_date, @sano_start_date);

-- 只临时调整当前连接的拼接长度，随后恢复。
SET @sano_saved_group_concat_max_len = @@SESSION.group_concat_max_len;
SET SESSION group_concat_max_len = 16384;

-- 标记：D0=1、D1=2、D3=4、D7=8、D14=16、D30=32、
-- D60=64、D90=128；统计日另占256，可与某个Dn同时命中。
SELECT
    GROUP_CONCAT(IF(@sano_max_age >= n,
        CONCAT(
            ', SUM(CASE WHEN active_day <= d', n,
            ' THEN amount_usd ELSE 0 END) AS amt', n
        ), '') ORDER BY n SEPARATOR ' '),
    GROUP_CONCAT(IF(@sano_max_age >= n,
        CONCAT(
            ', SUM(CASE WHEN (p.login_mask & ', mask_bit,
            ') != 0 THEN 1 ELSE 0 END) AS day', n, '_keep',
            ', SUM(CASE WHEN p.first_pay_day <= ',
            IF(n = 0, 'c.dayInt', CONCAT('c.d', n)),
            ' THEN 1 ELSE 0 END) AS day', n, '_pay',
            ', SUM(p.amt', n, ') AS day', n, '_amt'
        ), '') ORDER BY n SEPARATOR ' '),
    GROUP_CONCAT(IF(@sano_max_age >= n,
        CONCAT(
            ', CASE WHEN c.age_days >= ', n,
            ' THEN COALESCE(m.day', n, '_keep, 0) ELSE NULL END AS day', n, 'LoginCount',
            ', CASE WHEN c.age_days >= ', n,
            ' THEN COALESCE(m.day', n, '_pay, 0) ELSE NULL END AS day', n, 'Recharge',
            ', CASE WHEN c.age_days >= ', n,
            ' THEN CAST(COALESCE(m.day', n, '_amt, 0) AS CHAR) ELSE NULL END AS day', n, 'RechargeAmount'
        ),
        CONCAT(
            ', NULL AS day', n, 'LoginCount',
            ', NULL AS day', n, 'Recharge',
            ', NULL AS day', n, 'RechargeAmount'
        )
    ) ORDER BY n SEPARATOR ' '),
    GROUP_CONCAT(IF(@sano_max_age >= n AND n > 0,
        CONCAT(' WHEN d', n, ' THEN ', mask_bit), '') ORDER BY n SEPARATOR ' ')
INTO @sano_per_stage, @sano_m_stage, @sano_out_stage, @sano_login_cases
FROM (
    SELECT 0 AS n, 1 AS mask_bit
    UNION ALL SELECT 1, 2
    UNION ALL SELECT 3, 4
    UNION ALL SELECT 7, 8
    UNION ALL SELECT 14, 16
    UNION ALL SELECT 30, 32
    UNION ALL SELECT 60, 64
    UNION ALL SELECT 90, 128
) stages;

SET SESSION group_concat_max_len = @sano_saved_group_concat_max_len;

SET @sano_inst_filters = CONCAT(
    IF(NULLIF(TRIM(@sano_ad_channel), '') IS NOT NULL,
       ' AND i.ad_channel = TRIM(@sano_ad_channel)', ''),
    IF(NULLIF(TRIM(@sano_ad_account), '') IS NOT NULL,
       ' AND i.ad_account = TRIM(@sano_ad_account)', '')
);
SET @sano_reg_filters = CONCAT(
    IF(NULLIF(TRIM(@sano_country), '') IS NOT NULL,
       ' AND r.country_code = TRIM(@sano_country)', ''),
    IF(@sano_sex IS NOT NULL, ' AND r.sex = @sano_sex', ''),
    IF(@sano_source IS NOT NULL, ' AND r.source_code = @sano_source', ''),
    IF(NULLIF(TRIM(@sano_ad_channel), '') IS NOT NULL,
       ' AND r.ad_channel = TRIM(@sano_ad_channel)', ''),
    IF(NULLIF(TRIM(@sano_ad_account), '') IS NOT NULL,
       ' AND r.ad_account = TRIM(@sano_ad_account)', '')
);

SET @sano_query = CONCAT(
    IF(@sano_explain_analyze = 1, 'EXPLAIN ANALYZE ', ''),
    'WITH RECURSIVE
cal AS (
    SELECT
        @sano_start_date AS d,
        CAST(@sano_day_start AS UNSIGNED) AS dayInt,
        DATEDIFF(@sano_as_of_date, @sano_start_date) AS age_days,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 1 DAY), ''%Y%m%d'') AS UNSIGNED) AS d1,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 3 DAY), ''%Y%m%d'') AS UNSIGNED) AS d3,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 7 DAY), ''%Y%m%d'') AS UNSIGNED) AS d7,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 14 DAY), ''%Y%m%d'') AS UNSIGNED) AS d14,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 30 DAY), ''%Y%m%d'') AS UNSIGNED) AS d30,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 60 DAY), ''%Y%m%d'') AS UNSIGNED) AS d60,
        CAST(DATE_FORMAT(DATE_ADD(@sano_start_date, INTERVAL 90 DAY), ''%Y%m%d'') AS UNSIGNED) AS d90
    WHERE @sano_day_start <= @sano_effective_end
      AND DATEDIFF(@sano_end_date, @sano_start_date) < 1000
      AND @sano_as_of_day <= CAST(DATE_FORMAT(CURDATE(), ''%Y%m%d'') AS UNSIGNED)
      AND (@sano_source IS NULL OR @sano_source IN (1,2,3))
    UNION ALL
    SELECT
        DATE_ADD(c.d, INTERVAL 1 DAY),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 1 DAY), ''%Y%m%d'') AS UNSIGNED),
        c.age_days - 1,
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 2 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 4 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 8 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 15 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 31 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 61 DAY), ''%Y%m%d'') AS UNSIGNED),
        CAST(DATE_FORMAT(DATE_ADD(c.d, INTERVAL 91 DAY), ''%Y%m%d'') AS UNSIGNED)
    FROM cal c
    WHERE c.d < @sano_end_date
),
inst AS (
    SELECT i.day_int AS dayInt, COUNT(*) AS install
    FROM sano_user_install i
    WHERE i.day_int BETWEEN @sano_day_start AND @sano_effective_end
',
    @sano_inst_filters,
    '
    GROUP BY i.day_int
),
reg AS (
    SELECT r.user_id, r.day_int AS reg_day
    FROM sano_user_register r
    WHERE r.day_int BETWEEN @sano_day_start AND @sano_effective_end
',
    @sano_reg_filters,
    '
),
user_days AS (
    SELECT
        r.reg_day, r.user_id, a.day_int AS active_day,
        c.dayInt AS d0, c.d1, c.d3, c.d7, c.d14, c.d30, c.d60, c.d90,
        COALESCE(a.recharge_apple_coin, 0)
      + COALESCE(a.recharge_google_coin, 0)
      + COALESCE(a.recharge_third_coin, 0)
      + CAST(COALESCE(a.recharge_seller_coin, 0) AS DECIMAL(32,0))
        * CAST(0.0001 AS DECIMAL(5,4)) AS amount_usd
    FROM reg r
    JOIN cal c ON c.dayInt = r.reg_day
    LEFT JOIN sano_user_active a
      ON a.user_id = r.user_id
     AND a.day_int BETWEEN r.reg_day AND @sano_as_of_day
     AND a.day_int >= @sano_day_start
),
per_user AS (
    SELECT
        reg_day AS dayInt,
        BIT_OR(
            CAST(
                (CASE active_day WHEN d0 THEN 1 ',
    @sano_login_cases,
    ' ELSE 0 END)
                | (CASE WHEN active_day = @sano_as_of_day THEN 256 ELSE 0 END)
                AS UNSIGNED
            )
        ) AS login_mask,
        MIN(CASE WHEN amount_usd > 0 THEN active_day END) AS first_pay_day,
        SUM(amount_usd) AS total_amt
',
    @sano_per_stage,
    '
    FROM user_days
    GROUP BY reg_day, user_id
),
m AS (
    SELECT
        p.dayInt, COUNT(*) AS registered,
        SUM(CASE WHEN (p.login_mask & 256) != 0 THEN 1 ELSE 0 END) AS as_of_login,
        SUM(CASE WHEN p.first_pay_day IS NOT NULL THEN 1 ELSE 0 END) AS total_pay,
        SUM(p.total_amt) AS total_amt
',
    @sano_m_stage,
    '
    FROM per_user p
    JOIN cal c ON c.dayInt = p.dayInt
    GROUP BY p.dayInt
)
SELECT
    c.dayInt,
    @sano_as_of_day AS asOfDay,
    c.age_days AS ageDays,
    COALESCE(i.install, 0) AS install,
    COALESCE(m.registered, 0) AS `register`,
    COALESCE(m.as_of_login, 0) AS asOfLoginCount,
    ''日期、广告渠道、广告账户'' AS installFilterScope,
    CASE WHEN NULLIF(TRIM(@sano_country), '''') IS NULL
              AND @sano_sex IS NULL AND @sano_source IS NULL
         THEN 1 ELSE 0 END AS installRegRateApplicable,
    CASE WHEN NOT (NULLIF(TRIM(@sano_country), '''') IS NULL
                   AND @sano_sex IS NULL AND @sano_source IS NULL)
              THEN ''scope_mismatch''
         WHEN COALESCE(i.install, 0) = 0 THEN ''no_installs''
         ELSE ''available'' END AS installRegRateStatus,
    COALESCE(m.total_pay, 0) AS totalRechargeCount,
    CAST(COALESCE(m.total_amt, 0) AS CHAR) AS totalRechargeAmount
',
    @sano_out_stage,
    '
FROM cal c
LEFT JOIN inst i ON i.dayInt = c.dayInt
LEFT JOIN m ON m.dayInt = c.dayInt
ORDER BY c.dayInt DESC'
);

PREPARE sano_lifecycle_query FROM @sano_query;
EXECUTE sano_lifecycle_query;
DEALLOCATE PREPARE sano_lifecycle_query;
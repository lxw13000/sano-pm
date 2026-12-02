# 用户生命周期 SQL

保留两份查询入口，统一采用已实测并逐字段对账通过的V1.1：注册日期层复用阶段边界、整体未成熟阶段裁剪、BIT_OR压缩登录标记；仍按用户聚合，再按注册日期汇总。

- [用户生命周期_程序版.xml](用户生命周期_程序版.xml)：MyBatis动态select片段。
- [用户生命周期_验证版.sql](用户生命周期_验证版.sql)：可在MySQL客户端直接执行的参数化验证脚本。
- [UserLifecycleQueryDTO.java](UserLifecycleQueryDTO.java)：8个查询参数及内部阶段跨度计算方法。
- [UserLifecycleRowVO.java](UserLifecycleRowVO.java)：35个返回字段；金额为精确美元字符串。

## 程序版

将整个select复制到实际Mapper XML的mapper节点内。文件是select片段，不含mapper命名空间，不应单独加入MyBatis Mapper扫描；select id为selectUserLifecycle。
Mapper使用@Param("dto")显式命名查询DTO；XML省略parameterType，由MyBatis处理实际命名参数。resultType为com.ruoyi.sano.stat.domain.vo.UserLifecycleRowVO，业务入参和返回值均使用实体对象。

两个Java文件与SQL放在同一目录便于交付；接入程序时按package声明分别放到domain/dto、domain/vo。沿用项目现有Lombok @Data，兼容Java 8。SQL金额仍CAST AS CHAR，VO金额字段保持String，不转换为Double，也不提前保留两位。

在实际Mapper接口中加入以下方法并保留@Mapper注解，XML namespace对应实际接口；导入java.util.List、org.apache.ibatis.annotations.Param及上述DTO、VO：

~~~java
List<UserLifecycleRowVO> selectUserLifecycle(@Param("dto") UserLifecycleQueryDTO dto);
~~~

统一使用@Param("dto")命名DTO：SQL参数使用#{dto.dayStart}等写法，筛选条件使用dto.sex、dto.adChannel等属性。内部bind通过dto.calculateMaxAgeDays()调用原有方法，每次展开只计算一次；不新增字段或getter，派生阶段开关不属于客户端入参。调用端校验真实日期、必填参数及枚举，不依赖DTO自动补全日期。

| 参数 | 类型 | 含义 |
| --- | --- | --- |
| dayStart | Integer，必传 | 注册开始日期，YYYYMMDD |
| dayEnd | Integer，必传 | 注册结束日期，YYYYMMDD，包含当天 |
| asOfDay | Integer，必传 | 统计截止日期；程序默认取Sano Time·UTC+8今天 |
| countryCode | String，可空 | 用户唯一归属国家代码 |
| sex | Integer，可空 | 0未知，1男，2女；NULL表示全部 |
| sourceCode | Integer，可空 | 1广告，2邀请，3自然量；NULL表示全部 |
| adChannel | String，可空 | 广告渠道，例如FB |
| adAccount | String，可空 | 广告账户 |

字符串为NULL、空串或仅空格表示全部，具体值去掉首尾空格。多个筛选条件采用AND组合。主来源不再接受4/5作为快捷编码。所有输入通过#{}绑定，未使用${}。

绑定写法：必填日期参数和已判断非空的动态筛选参数省略jdbcType。主来源合法性及安装范围状态判断中，countryCode、sex、sourceCode可能以NULL直接参与SQL，保留相应VARCHAR/TINYINT声明。不等于统一使用!=；仍使用#{}安全绑定，不影响既有统计口径。

调用端应校验真实日期、dayStart不晚于有效结束日、截止日不晚于今天、性别/主来源枚举合法。有效结束日为MIN(dayEnd,asOfDay)。一次最多1000个注册日期；SQL也对反向/过长区间及未来截止日做保护，非法范围不输出数据。

## 验证版

只修改文件顶部SET参数，然后在同一数据库连接中按顺序执行整个文件（SET、动态条件生成、PREPARE、EXECUTE、DEALLOCATE PREPARE）。默认样例注册日期为20260808～20261201，截止日20261201，其他筛选全部。脚本仅设置本连接变量、准备并执行只读查询，不创建表或修改业务数据。需要MySQL 8.0；执行计划开关需要8.0.18+。

日历、安装、注册、活跃明细共用顶部日期输入，不再逐处手改日期。统计今天时，将as_of_day参数设为数据库当天的YYYYMMDD整数；数据库和程序统一使用Sano Time·UTC+8。

验证版与程序版一样，只生成已选择的筛选条件。国家、渠道、账户为NULL、空串或仅空格时不拼接条件；性别和主来源只以NULL表示全部，性别0仍有效。拼接的都是固定SQL片段，实际筛选值保留为连接变量引用，不直接拼入SQL文本。两版参数传递方式仍不同，实际程序性能以MyBatis展开、绑定后的SQL为准。

默认@sano_explain_analyze=0返回35个基础及状态字段。改为1后重新执行整个文件，即返回EXPLAIN ANALYZE实际执行计划（MySQL 8.0.18+，会实际运行查询）。改参后必须重新生成@sano_query并PREPARE，不要只重跑EXECUTE；需要查看生成的查询文本时，可在同一连接执行SELECT @sano_query。

V1.1由第二轮已实测候选整理而来，未纳入第三轮“过滤非关键日零充值记录”等尚未实测的方案。

- 注册日期的阶段边界放入递归日历CTE，每个注册日期计算一次。
- 累计付费人数直接比较首次正金额充值日期与阶段日期，不再按用户转换first_pay_age。
- 按最早注册日至统计截止日跨度决定实际聚合阶段；35个输出字段始终保留，整体未成熟阶段直接返回NULL。
- 登录标记D0/D1/D3/D7/D14/D30/D60/D90分别占1/2/4/8/16/32/64/128，统计日另占256。BIT_OR按用户合并，汇总时按位还原人数；同一天同时是Dn和统计日时两位均保留。
- 安装、注册的可选筛选只在已选择时生成，避免空参数OR造成扫描退化。

程序版通过DTO与MyBatis动态标签实现；验证版通过连接变量和固定SQL片段实现。二者查询口径一致，参数绑定方式仍不同，程序实库耗时需接入后复测。

## 保留的口径

- D0、D1、D3、D7、D14、D30、D60、D90全部保留，未到期指标为NULL，页面展示“-”。观察日当天返回截至查询时已入库的数据。
- dayNLoginCount：第N个自然日当天打开过App的去重用户数，非累计或连续登录人数。D0也按活跃表当天记录计算，不自动等于注册人数。
- asOfLoginCount：该注册批次在统计截止日当天打开过App的去重人数，在页面放于注册日至统计日累计组首项；无活跃为0。遵循当前国家、性别、主来源、渠道、账户筛选。各注册日期相加仅表示所选范围贡献的统计日活跃，不自动等于全平台DAU。复用已有活跃关联，不增加一次活跃表查询。
- 留存率由页面计算：dayNLoginCount÷该批注册人数。D0仍无留存率，统计日留存率用asOfLoginCount÷注册人数。
- dayNRecharge/Amount：D0至第N天累计的去重付费人数及精确金额；RechargeRate、ARPU、ARPPU由页面统一计算，不再由SQL返回。
- 消费者金额：Apple+Google+用户三方美元金额+消费者到账币商金币÷10000。金额按原始精度累计并以十进制字符串返回，不提前舍入，币商购币不在本查询中重复计入。
- 总付费统计注册日至截止日，不在D90截断。每个用户求首次正金额付费日期，以此判断各阶段累计付费人数。
- 安装数只响应日期、广告渠道、广告账户。筛选国家、性别或主来源时，安装数仍展示原范围，安装注册转化率由页面显示“-”，SQL返回状态scope_mismatch。
- 安装注册转化率在页面计算为同日注册人数÷同日安装数；安装为0或筛选范围不适用时为NULL。SQL不返回该比率。
- SQL不返回比例和人均金额。金额是精确美元字符串，当前实际最小精度0.0001美元；金币使用精确十进制0.0001折算。前端按整数精度计算，比率六位、人均金额四位，展示金额两位、百分比两位；CSV累计金额保留四位。
- 不返回dayNStatus字段。installRegRateApplicable、installRegRateStatus用于说明安装指标的筛选适用性，仍保留。

## 数据与验证边界

依赖用户提供的注册表user_id主键、安装表device_id主键、活跃表(user_id,day_int)主键。活跃表记录应对应当天打开过App；充值字段应是已成功入库的美元/金币日汇总。

用户已提供原版、第一轮优化版1.0和第二轮优化版1.1的MySQL导出结果，均为20260808～20261201、统计截止日20261201，116行×35个字段。两两逐字段对比4060个数据单元格，差异为0；615个未成熟阶段空值一致，统计日与Dn重合时登录人数一致。第二轮单次执行计划约7.84秒，运行时缓存和负载会影响耗时，此数值不作为性能承诺。

整理后的程序版验证包含DTO/VO编译、真实MyBatis动态展开，以及与已验证候选在61组样例和512种登录标记组合下的离线结果比对。离线SQL样例使用SQLite日期和BIT_OR兼容实现；MySQL实测证据来自用户前述导出和执行计划，程序接入后的实库性能仍需复测。本地编译、对比临时文件在完成后清理。

未创建索引或修改业务表，未修改本目录之外的项目文件。仍仅保留程序版、验证版两份查询入口，不保留旧版、诊断脚本和编译产物。

## 当前返回契约：35个基础及状态字段

- 日期：dayInt、asOfDay、ageDays。
- 基础计数：install、register、asOfLoginCount。
- 安装范围：installFilterScope、installRegRateApplicable、installRegRateStatus。
- 截至统计日累计：totalRechargeCount、totalRechargeAmount。
- D0/D1/D3/D7/D14/D30/D60/D90：每阶段dayNLoginCount、dayNRecharge、dayNRechargeAmount，共24项。

金额字段为精确美元十进制字符串，NULL只表示阶段未到期。接口请保留字符串精度，避免先转换浮点数或保留两位再传页面。页面调用nuDeriveCohortRows计算全部派生指标；读取SQL结果不需要重复查询。显示指标、分组、日期横纵排列及参考标准均属于前端展示，不影响SQL聚合。

默认页面“近N天”传dayStart=统计日减N个自然日、dayEnd=asOfDay=今天，共N+1个注册日期；“全部”筛选传NULL，性别0保留。数据库、程序统计日统一Sano Time·UTC+8。

此版本统一为已对账通过的V1.1，并使用明确的DTO/VO契约；保留既有筛选、阶段成熟度、累计口径和精确金额。服务端无需在SQL中重复返回派生比率。

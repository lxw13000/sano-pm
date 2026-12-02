# 用户生命周期 SQL

仅保留两份查询入口，采用已实测的“按用户聚合，再按注册日期汇总”优化逻辑。

- [用户生命周期_程序版.xml](用户生命周期_程序版.xml)：MyBatis动态select片段。
- [用户生命周期_验证版.sql](用户生命周期_验证版.sql)：可在MySQL客户端直接执行的参数化验证脚本。

## 程序版

将整个select复制到现有Mapper XML的mapper节点内。文件是select片段，不含mapper命名空间，不应单独加入MyBatis Mapper扫描；select id为selectUserLifecycle，parameterType和resultType暂用map，可按现有接口、DTO调整。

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

调用端应校验真实日期、dayStart不晚于有效结束日、截止日不晚于今天、性别/主来源枚举合法。有效结束日为MIN(dayEnd,asOfDay)。一次最多1000个注册日期；SQL也对反向/过长区间及未来截止日做保护，非法范围不输出数据。

## 验证版

只修改文件顶部SET参数，然后在同一数据库连接中按顺序执行整个文件（SET、动态条件生成、PREPARE、EXECUTE、DEALLOCATE PREPARE）。默认样例注册日期为20260808～20261201，截止日20261201，其他筛选全部。脚本仅设置本连接变量、准备并执行只读查询，不创建表或修改业务数据。需要MySQL 8.0。

日历、安装、注册、活跃明细共用顶部日期输入，不再逐处手改日期。统计今天时，将as_of_day参数设为数据库当天的YYYYMMDD整数；数据库和程序统一使用Sano Time·UTC+8。

验证版与程序版一样，只生成已选择的筛选条件。国家、渠道、账户为NULL、空串或仅空格时不拼接条件；性别和主来源只以NULL表示全部，性别0仍有效。拼接的都是固定SQL片段，实际筛选值保留为连接变量引用，不直接拼入SQL文本。两版参数传递方式仍不同，实际程序性能以MyBatis展开、绑定后的SQL为准。

默认@sano_explain_analyze=0返回35个基础及状态字段。改为1后重新执行整个文件，即返回EXPLAIN ANALYZE实际执行计划（MySQL 8.0.18+，会实际运行查询）。改参后必须重新生成@sano_query并PREPARE，不要只重跑EXECUTE；需要查看生成的查询文本时，可在同一连接执行SELECT @sano_query。

本次用户提供的同范围安装查询对照中，去掉两个空筛选OR后约44毫秒、扫描约10万行；加回OR后约2.10秒、扫描约46.4万行。日期变量和LEAST在不含这两个OR的测试中仍可走覆盖索引范围扫描，因此此次仅移除安装、注册筛选中的可选OR写法，不强制索引、不更改聚合口径。完整查询的活跃关联和按用户聚合仍有成本，整体耗时需实库复测。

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

本次已完成XML解析、720组动态筛选组合的SQL展开一致性核对，以及程序版、新旧验证写法29组参数的本地样例模拟比对，并对返回的基础字段、筛选、阶段成熟度和精确金额进行核对；前端已验证SQL样例转换、派生计算、汇总、颜色、详情及导出。SQL模拟使用SQLite日期兼容层，不替代MySQL Mapper集成测试、实库对账或性能测试。

本次仅整理查询入口，未创建索引、修改业务表或切换到尚未实测的按日期直接聚合候选。旧SQL、候选、诊断脚本和重复说明已清理。

## 当前返回契约：35个基础及状态字段

- 日期：dayInt、asOfDay、ageDays。
- 基础计数：install、register、asOfLoginCount。
- 安装范围：installFilterScope、installRegRateApplicable、installRegRateStatus。
- 截至统计日累计：totalRechargeCount、totalRechargeAmount。
- D0/D1/D3/D7/D14/D30/D60/D90：每阶段dayNLoginCount、dayNRecharge、dayNRechargeAmount，共24项。

金额字段为精确美元十进制字符串，NULL只表示阶段未到期。接口请保留字符串精度，避免先转换浮点数或保留两位再传页面。页面调用nuDeriveCohortRows计算全部派生指标；读取SQL结果不需要重复查询。显示指标、分组、日期横纵排列及参考标准均属于前端展示，不影响SQL聚合。

默认页面“近N天”传dayStart=统计日减N个自然日、dayEnd=asOfDay=今天，共N+1个注册日期；“全部”筛选传NULL，性别0保留。数据库、程序统计日统一Sano Time·UTC+8。

此变更保留既有按用户聚合和全部筛选、阶段成熟度逻辑，只删去最终派生字段及提前舍入；性能收益需MySQL实测，不能据此承诺大幅提速。

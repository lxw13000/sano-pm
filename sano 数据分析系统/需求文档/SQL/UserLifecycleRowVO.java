package com.ruoyi.sano.stat.domain.vo;

import lombok.Data;

/**
 * 注册批次明细基础数据，共35个字段。
 * 金额使用String承接SQL的精确十进制字符串，保持前端精度契约。
 * 留存率、充值率、ARPU、ARPPU由前端统一计算，不在本对象重复返回。
 */
@Data
public class UserLifecycleRowVO {

    /** 注册日期，YYYYMMDD。 */
    private Integer dayInt;

    /** 统计截止日，YYYYMMDD。 */
    private Integer asOfDay;

    /** 注册日至统计截止日相差的自然日数。 */
    private Integer ageDays;

    /** 同日安装人数，仅响应日期、广告渠道、广告账户。 */
    private Long install;

    /** 当前筛选下的注册人数；页面计算比率的分母。 */
    private Long register;

    /** 该注册批次在统计截止日当天登录的去重人数。 */
    private Long asOfLoginCount;

    /** 安装指标适用范围：日期、广告渠道、广告账户。 */
    private String installFilterScope;

    /** 安装注册转化率是否适用：1适用，0筛选范围不一致。 */
    private Integer installRegRateApplicable;

    /** available、scope_mismatch或no_installs。 */
    private String installRegRateStatus;

    /** 注册日至统计截止日累计去重充值人数，不在D90截断。 */
    private Long totalRechargeCount;

    /** 注册日至统计截止日累计精确美元金额字符串，不提前舍入。 */
    private String totalRechargeAmount;

    /** 注册后第0个自然日当天登录人数；未到期为null。 */
    private Long day0LoginCount;

    /** D0至D0累计去重充值人数；未到期为null。 */
    private Long day0Recharge;

    /** D0至D0累计精确美元金额字符串；未到期为null。 */
    private String day0RechargeAmount;

    /** 注册后第1个自然日当天登录人数；未到期为null。 */
    private Long day1LoginCount;

    /** D0至D1累计去重充值人数；未到期为null。 */
    private Long day1Recharge;

    /** D0至D1累计精确美元金额字符串；未到期为null。 */
    private String day1RechargeAmount;

    /** 注册后第3个自然日当天登录人数；未到期为null。 */
    private Long day3LoginCount;

    /** D0至D3累计去重充值人数；未到期为null。 */
    private Long day3Recharge;

    /** D0至D3累计精确美元金额字符串；未到期为null。 */
    private String day3RechargeAmount;

    /** 注册后第7个自然日当天登录人数；未到期为null。 */
    private Long day7LoginCount;

    /** D0至D7累计去重充值人数；未到期为null。 */
    private Long day7Recharge;

    /** D0至D7累计精确美元金额字符串；未到期为null。 */
    private String day7RechargeAmount;

    /** 注册后第14个自然日当天登录人数；未到期为null。 */
    private Long day14LoginCount;

    /** D0至D14累计去重充值人数；未到期为null。 */
    private Long day14Recharge;

    /** D0至D14累计精确美元金额字符串；未到期为null。 */
    private String day14RechargeAmount;

    /** 注册后第30个自然日当天登录人数；未到期为null。 */
    private Long day30LoginCount;

    /** D0至D30累计去重充值人数；未到期为null。 */
    private Long day30Recharge;

    /** D0至D30累计精确美元金额字符串；未到期为null。 */
    private String day30RechargeAmount;

    /** 注册后第60个自然日当天登录人数；未到期为null。 */
    private Long day60LoginCount;

    /** D0至D60累计去重充值人数；未到期为null。 */
    private Long day60Recharge;

    /** D0至D60累计精确美元金额字符串；未到期为null。 */
    private String day60RechargeAmount;

    /** 注册后第90个自然日当天登录人数；未到期为null。 */
    private Long day90LoginCount;

    /** D0至D90累计去重充值人数；未到期为null。 */
    private Long day90Recharge;

    /** D0至D90累计精确美元金额字符串；未到期为null。 */
    private String day90RechargeAmount;
}

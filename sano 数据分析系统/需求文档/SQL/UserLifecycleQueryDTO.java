package com.ruoyi.sano.stat.domain.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

/**
 * 新增用户看板注册批次查询参数。
 * 日期均为Sano Time·UTC+8的YYYYMMDD整数；调用端校验日期、枚举与范围。
 * 单个DTO直接传给Mapper，不继承旧查询DTO。
 */
@Data
public class UserLifecycleQueryDTO {

    /** 注册开始日期，必传，例如20260808。 */
    private Integer dayStart;

    /** 注册结束日期，必传，包含当天；有效结束日取与asOfDay的较小值。 */
    private Integer dayEnd;

    /** 统计截止日，必传；页面查询时由程序固定为UTC+8当天。 */
    private Integer asOfDay;

    /** 用户唯一归属国家；null、空串或仅空格表示全部。 */
    private String countryCode;

    /** 性别：null全部，0未知，1男，2女。 */
    private Integer sex;

    /** 主来源：null全部，1广告，2邀请，3自然量。 */
    private Integer sourceCode;

    /** 广告渠道；null、空串或仅空格表示全部；安装数也响应此条件。 */
    private String adChannel;

    /** 广告账户；null、空串或仅空格表示全部；安装数也响应此条件。 */
    private String adAccount;

    /**
     * MyBatis内部阶段裁剪依据，从原始日期计算，不接受客户端阶段开关。
     * 此方法不是JavaBean getter，不增加JSON参数字段；非法日期会抛出异常。
     * 缺少开始日或截止日时返回-1，SQL日期保护不输出注册批次。
     *
     * @return 最早注册日期距统计截止日的自然日数
     */
    public long calculateMaxAgeDays() {
        if (dayStart == null || asOfDay == null) {
            return -1L;
        }
        LocalDate start = LocalDate.parse(
                String.valueOf(dayStart), DateTimeFormatter.BASIC_ISO_DATE);
        LocalDate asOf = LocalDate.parse(
                String.valueOf(asOfDay), DateTimeFormatter.BASIC_ISO_DATE);
        return ChronoUnit.DAYS.between(start, asOf);
    }
}

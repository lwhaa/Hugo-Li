# 学习随笔与 BUG 排坑记录

开发过程中遇到的问题、排查过程和最终解决方案。

## 坑 1：STM32 UART 发送第一个字节丢失

**现象**：上电后串口发的第一条消息第一个字节永远是 `00`。

**原因**：`USART_SR` 的 TC 标志位在初始化后默认置位（表示发送完成）。调用 `HAL_UART_Transmit()` 前需要先清除 TC。

**解决**：
```c
// UART 初始化后加这一句
__HAL_UART_CLEAR_FLAG(&huart1, UART_FLAG_TC);
```

## 坑 2：I2C 总线 SDA 一直被拉低

**现象**：I2C 通信一段时间后 SDA 保持低电平，总线上所有设备无法通信。

**原因**：从机在主机读数据时把 SDA 拉低，主机没发完最后一个时钟就停止了。

**解决**：
```c
// 软件复位 I2C 总线：SCL 发 9 个脉冲释放 SDA
void I2C_BusReset(void)
{
    GPIO_InitTypeDef gpio = {0};
    gpio.Pin  = GPIO_PIN_6 | GPIO_PIN_7;  // SCL, SDA
    gpio.Mode = GPIO_MODE_OUTPUT_OD;
    gpio.Pull = GPIO_PULLUP;
    HAL_GPIO_Init(GPIOB, &gpio);

    // SCL 发 9 个脉冲
    for (int i = 0; i < 9; i++) {
        HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, 0);
        delay_us(10);
        HAL_GPIO_WritePin(GPIOB, GPIO_PIN_6, 1);
        delay_us(10);
    }
    // 重新初始化为 I2C 功能
    MX_I2C1_Init();
}
```

## 坑 3：Keil Optimization 导致代码不正常

**现象**：Debug 模式下正常，开 -O1/-O2 优化后功能异常。

**原因**：变量没加 `volatile`，编译器优化掉了"看似无用"的内存访问。

**排查方法**：
1. 先在 -O0 验证逻辑正确
2. 逐步提高优化等级，定位哪个函数出问题
3. 检查该函数的变量是否都有 `volatile`
4. 如果单步调试行为异常，用 `__attribute__((optimize("O0")))` 临时关闭该函数优化

## 坑 4：PCB 打板回来 ST-LINK 连不上

**排查流程**：

```
测 3.3V 对 GND 是否短路?
  ├── 是 → 检查焊接短路，电容焊反
  └── 否 → 测 NRST 引脚是否为 3.3V?
            ├── 否 → 检查复位电路
            └── 是 → 测晶振是否起振（示波器）
                    ├── 否 → 换晶振或电容
                    └── 是 → 检查 SWD 接线
```

## 学习记录

### 2026-07 学习计划
- [x] 搭好个人博客
- [ ] 完成 STM32F103 外设全部例程
- [ ] 画一块 STM32 核心板，嘉立创免费打样
- [ ] 学习 FreeRTOS 任务调度原理

---

踩坑是正常的，关键是不要踩同一个坑两次。写下来，下次直接翻笔记。

# STM32 项目实战

实际项目中的常见需求与解决方案。

## 项目 1：温湿度监测系统

### 硬件清单

| 模块 | 型号 | 接口 |
|------|------|------|
| MCU | STM32F103C8T6 | — |
| 温湿度传感器 | DHT22 | 单总线 GPIO |
| 显示屏 | 0.96" OLED | I2C |
| 串口模块 | CH340 | UART |

### 软件架构

```
main.c
├── SystemClock_Config()     // HSE 8MHz → PLL 72MHz
├── DHT22_Init()             // 单总线初始化
├── OLED_Init()              // I2C OLED 初始化
├── UART1_Init()             // 调试输出
└── while(1)
    ├── DHT22_Read()         // 读取温湿度
    ├── OLED_Display()       // 屏幕刷新
    └── HAL_Delay(2000)      // 2s 采样间隔
```

### 关键代码

```c
// DHT22 读取温湿度
typedef struct {
    float temperature;
    float humidity;
} DHT22_Data;

DHT22_Data DHT22_Read(void)
{
    DHT22_Data data = {0};
    uint8_t buf[5] = {0};

    // 发送起始信号：拉低 1ms，拉高 30us
    DHT22_OUTPUT();
    DHT22_LOW();
    HAL_Delay(1);
    DHT22_HIGH();
    delay_us(30);
    DHT22_INPUT();

    // 等待 DHT22 响应
    // ... 40bit 数据读取逻辑 ...

    data.humidity    = (float)((buf[0] << 8) | buf[1]) / 10.0;
    data.temperature = (float)(((buf[2] & 0x7F) << 8) | buf[3]) / 10.0;

    return data;
}
```

## 项目 2：简易逻辑分析仪

利用 STM32 的 GPIO + DMA 高速采样，配合上位机显示波形。

### 技术要点

- **定时器触发 DMA** — 用 TIM 溢出事件触发 DMA 搬运 GPIO IDR 到内存
- **采样率** — TIM 分频控制采样间隔，最高可达 20MHz
- **上位机通信** — USB CDC (虚拟串口) 高速传输采样数据

## 项目开发流程

```
需求分析 → 芯片选型 → 原理图设计 → PCB Layout
    → 打板焊接 → 模块调试 → 联调测试 → 固件迭代
```

### 模块调试原则

1. **先验证电源** — 用万用表测各测试点电压是否正确
2. **再验证最小系统** — 晶振起振、复位正常、SWD 可连接
3. **逐个外设调通** — 不要一次写完所有驱动，每写一个就测一个
4. **串口日志** — 关键节点用 `printf` 输出状态，比断点调试更高效

> 复杂项目不要一上来就写代码。先画流程图、梳理状态机、定义好数据结构，再动手。

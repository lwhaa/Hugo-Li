# 基础外设例程

STM32 最常用的外设驱动示例，基于 HAL 库。

## GPIO — 点灯与按键

```c
// LED 初始化与闪烁
void LED_Init(void)
{
    __HAL_RCC_GPIOB_CLK_ENABLE();
    GPIO_InitTypeDef gpio = {0};
    gpio.Pin   = GPIO_PIN_0;
    gpio.Mode  = GPIO_MODE_OUTPUT_PP;
    gpio.Pull  = GPIO_NOPULL;
    gpio.Speed = GPIO_SPEED_FREQ_LOW;
    HAL_GPIO_Init(GPIOB, &gpio);
}

// 按键读取（带消抖）
uint8_t Key_Read(GPIO_TypeDef *port, uint16_t pin)
{
    if (HAL_GPIO_ReadPin(port, pin) == GPIO_PIN_RESET)
    {
        HAL_Delay(20);  // 消抖 20ms
        if (HAL_GPIO_ReadPin(port, pin) == GPIO_PIN_RESET)
            return 1;
    }
    return 0;
}
```

## UART — 串口通信

```c
// UART1 初始化 115200-8-N-1
UART_HandleTypeDef huart1;

void UART1_Init(void)
{
    __HAL_RCC_USART1_CLK_ENABLE();
    __HAL_RCC_GPIOA_CLK_ENABLE();

    /* PA9=TX, PA10=RX */
    GPIO_InitTypeDef gpio = {0};
    gpio.Pin       = GPIO_PIN_9 | GPIO_PIN_10;
    gpio.Mode      = GPIO_MODE_AF_PP;
    gpio.Pull      = GPIO_NOPULL;
    gpio.Speed     = GPIO_SPEED_FREQ_HIGH;
    gpio.Alternate = GPIO_AF7_USART1;
    HAL_GPIO_Init(GPIOA, &gpio);

    huart1.Instance          = USART1;
    huart1.Init.BaudRate     = 115200;
    huart1.Init.WordLength   = UART_WORDLENGTH_8B;
    huart1.Init.StopBits     = UART_STOPBITS_1;
    huart1.Init.Parity       = UART_PARITY_NONE;
    huart1.Init.Mode         = UART_MODE_TX_RX;
    HAL_UART_Init(&huart1);
}

// printf 重定向到 UART1
int fputc(int ch, FILE *f)
{
    HAL_UART_Transmit(&huart1, (uint8_t *)&ch, 1, 10);
    return ch;
}
```

## SPI — 外设通信

SPI 四线制：SCK、MOSI、MISO、CS（NSS）。

- **模式 0** (CPOL=0, CPHA=0)：空闲低电平，上升沿采样（最常用）
- **模式 3** (CPOL=1, CPHA=1)：空闲高电平，下降沿采样

```c
// SPI1 初始化，模式0，18MHz
void SPI1_Init(void)
{
    hspi1.Instance            = SPI1;
    hspi1.Init.Mode           = SPI_MODE_MASTER;
    hspi1.Init.Direction      = SPI_DIRECTION_2LINES;
    hspi1.Init.CLKPolarity    = SPI_POLARITY_LOW;
    hspi1.Init.CLKPhase       = SPI_PHASE_1EDGE;
    hspi1.Init.BaudRatePrescaler = SPI_BAUDRATEPRESCALER_4;
    hspi1.Init.DataSize       = SPI_DATASIZE_8BIT;
    HAL_SPI_Init(&hspi1);
}
```

## ADC — 模数转换

```c
// ADC1 单通道采集，12位分辨率
uint16_t ADC_ReadChannel(ADC_HandleTypeDef *hadc, uint32_t channel)
{
    ADC_ChannelConfTypeDef sConfig = {0};
    sConfig.Channel = channel;
    sConfig.Rank    = ADC_REGULAR_RANK_1;
    sConfig.SamplingTime = ADC_SAMPLETIME_239CYCLES_5;
    HAL_ADC_ConfigChannel(hadc, &sConfig);

    HAL_ADC_Start(hadc);
    HAL_ADC_PollForConversion(hadc, 100);
    return HAL_ADC_GetValue(hadc);
}
```

## 外设调试要点

1. **时钟必须先使能** — 忘记 `__HAL_RCC_xxx_CLK_ENABLE()` 是最常见的错误
2. **引脚复用** — 外设功能必须设置 `GPIO_MODE_AF_PP`，查数据手册确认 AF 编号
3. **中断优先级** — 多个外设用中断时，合理分配抢占优先级和子优先级
4. **DMA 配合** — 高速外设（SPI、ADC）建议用 DMA 减少 CPU 占用

---

掌握这些基础外设，大部分单片机项目都能应对。

# STM32环境搭建

从零开始配置 STM32 嵌入式开发环境。

## Keil MDK 安装与配置

1. 前往 ARM 官网下载 Keil MDK-ARM
2. 安装时选择默认路径，注意路径不要带中文或空格
3. 安装芯片包：打开 Pack Installer，搜索 `STM32F1` 或对应型号，点击 Install

## VSCode + ARM GCC 方案

如果不想用 Keil，可以走开源方案：

```bash
# 安装 ARM GNU Toolchain
# 下载地址: https://developer.arm.com/tools-and-software/open-source-software/developer-tools/gnu-toolchain

# 安装后验证
arm-none-eabi-gcc --version
```

### VSCode 插件

- **Cortex-Debug** — 调试 STM32
- **ARM** — ARM 汇编语法高亮
- **C/C++** — 微软 C/C++ 语言支持

## STM32CubeMX 代码生成

1. 新建工程，选择芯片型号
2. 配置时钟树（HSE + PLL → 系统时钟）
3. 配置外设引脚（GPIO、UART、SPI 等）
4. 生成代码，选择工具链为 MDK-ARM 或 Makefile

```c
// 生成后的 main.c 示例骨架
int main(void)
{
    HAL_Init();
    SystemClock_Config();
    MX_GPIO_Init();
    MX_USART1_UART_Init();

    while (1)
    {
        HAL_GPIO_TogglePin(LED_GPIO_Port, LED_Pin);
        HAL_Delay(500);
    }
}
```

## 烧录工具

| 工具 | 适用场景 |
|------|----------|
| ST-LINK Utility | STM32 全系列，官方工具 |
| J-Flash | J-Link 调试器配套 |
| OpenOCD | 开源方案，配合 VSCode 使用 |
| STM32CubeProgrammer | ST 官方最新，支持 USB/UART/ST-LINK |

## 常见问题

> **Q: Keil 编译报错 "core_cm3.h: No such file"**
>
> A: 芯片包未安装或版本不匹配，在 Pack Installer 中确认对应系列的 CMSIS 包已安装。

> **Q: ST-LINK 连接不上芯片**
>
> A: 检查接线（SWCLK、SWDIO、GND、3.3V），确认芯片供电正常，BOOT0 接地。

---

环境搭好，就可以开始点灯了 💡

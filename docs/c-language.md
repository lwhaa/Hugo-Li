# C语言编程与代码调试

嵌入式 C 语言的最佳实践与调试技巧。

## 内存与指针

### 指针基础

```c
// 寄存器操作 — 嵌入式中最常用的指针用法
#define GPIOB_ODR  (*(volatile uint32_t *)0x40010C0C)

// 置位 PB0
GPIOB_ODR |= (1 << 0);

// 清零 PB0
GPIOB_ODR &= ~(1 << 0);
```

### volatile 关键字

凡是被中断、DMA、多线程修改的变量，必须声明 `volatile`：

```c
volatile uint8_t uart_rx_flag = 0;  // 中断中修改
volatile uint32_t ms_tick = 0;      // SysTick 中累加
```

> 不加 volatile 的话，编译器优化可能把变量缓存到寄存器，导致读取到旧值。

### 函数指针 — 回调机制

```c
// 定义回调类型
typedef void (*uart_callback_t)(uint8_t data);

// 注册回调
static uart_callback_t rx_callback = NULL;

void UART_RegisterRxCallback(uart_callback_t cb) {
    rx_callback = cb;
}

// 中断中调用
void USART1_IRQHandler(void) {
    uint8_t data = USART1->DR;
    if (rx_callback) rx_callback(data);
}
```

## 调试技巧

### HardFault 排查

HardFault 就是程序跑飞了。最常见的 3 个原因：

| 原因 | 典型场景 |
|------|---------|
| 空指针解引用 | 未初始化的函数指针 |
| 数组越界 | `buf[100]` 访问 `buf[100]`（下标从 0 开始） |
| 栈溢出 | 局部大数组 + 递归调用 |

```c
// HardFault 发生时，查看这几个寄存器定位问题：
// SP  — 栈指针，看是否跑到非法地址
// PC  — 程序计数器，指向触发异常的指令地址
// LR  — 返回地址，配合反汇编定位调用来源
```

### 死机复位一键定位

```c
// 在 main() 开头加这段，判断复位来源
if (__HAL_RCC_GET_FLAG(RCC_FLAG_IWDGRST)) {
    // 看门狗复位 → 程序卡死了
    printf("Reset: IWDG\n");
    __HAL_RCC_CLEAR_RESET_FLAGS();
}
if (__HAL_RCC_GET_FLAG(RCC_FLAG_PORRST)) {
    printf("Reset: Power-on\n");
}
```

### 看门狗喂狗

```c
IWDG_HandleTypeDef hiwdg;

void IWDG_Init(void) {
    hiwdg.Instance       = IWDG;
    hiwdg.Init.Prescaler = IWDG_PRESCALER_64;   // 40kHz / 64
    hiwdg.Init.Reload    = 625;                  // 约 1s 超时
    HAL_IWDG_Init(&hiwdg);
}

// 主循环中定期喂狗
HAL_IWDG_Refresh(&hiwdg);
```

## 代码规范

1. **命名**：外设驱动用 `Peripheral_Action()`，如 `UART1_SendByte()`
2. **宏常量**：`#define LED_PIN GPIO_PIN_13`，不用魔数
3. **错误处理**：每个 HAL 函数返回后检查 `HAL_OK`
4. **模块化**：一个 `.c/.h` 只负责一个外设

---

嵌入式 C 的核心就两点：**掌控内存**、**理解时序**。其它都是这两点的延伸。

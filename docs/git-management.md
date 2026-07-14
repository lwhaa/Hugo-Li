# Git 工程管理

嵌入式项目的 Git 工作流与最佳实践。

## 仓库初始化

```bash
git init
git add -A
git commit -m "Initial commit: STM32 project skeleton"
```

### .gitignore — 必须忽略的文件

```bash
# Keil 编译产物
*.uvguix.*
*.uvoptx
Listings/
Objects/
*.hex
*.bin

# CubeMX 生成的不需要版本控制的文件
Drivers/CMSIS/

# VSCode 本地配置
.vscode/settings.json

# 系统文件
.DS_Store
Thumbs.db
```

## 分支策略

嵌入式项目通常团队小，推荐简单的分支模型：

```bash
main          # 稳定发布版（随时可烧录）
├── develop   # 开发分支（日常提交到这里）
│   ├── feature/xxx   # 新功能分支
│   └── fix/xxx       # BUG 修复分支
```

### 常用操作

```bash
# 新建功能分支
git checkout -b feature/uart-dma develop

# 开发完成后合并
git checkout develop
git merge --no-ff feature/uart-dma

# 打标签（发布版本）
git tag -a v1.0.0 -m "Release v1.0.0: 温湿度监测功能完成"
```

## Commit 规范

```
<type>: <简短描述>

<详细说明（可选）>
```

### Type 类型

| type | 说明 |
|------|------|
| feat | 新功能 |
| fix | BUG 修复 |
| docs | 文档修改 |
| refactor | 代码重构 |
| hw | 硬件相关（原理图、PCB） |

### 示例

```
feat: 添加 DHT22 温湿度传感器驱动

- 实现单总线读取时序
- 添加 CRC 校验
- 采样间隔 2s
```

## 硬件文件管理

原理图和 PCB 文件是二进制格式，Git 无法 diff。建议：

1. **Commit Message 写清楚修改了什么**
2. **导出 PDF 版本**放到仓库方便在线预览
3. **BOM 表导出 CSV** 版本控制

```bash
# 提交硬件文件时务必写清楚描述
git commit -m "hw: PCB V1.2 — 增加 ESD 防护，调整晶振布局"
```

## 实用 Git 技巧

```bash
# 查看某行代码是谁改的（排查 BUG 何时引入）
git blame -L 100,120 src/main.c

# 暂存当前工作（临时切分支）
git stash
git checkout other-branch
# 回来时恢复
git stash pop

# 撤销某次提交（保留修改内容）
git reset --soft HEAD~1

# 查看两个版本的差异
git diff v1.0.0..v1.1.0 -- src/
```

---

Git 是工程师的基本功，和 C 语言、万用表一样重要。

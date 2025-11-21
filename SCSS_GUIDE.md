# SCSS 模块化架构说明

## 📁 样式文件结构

```
src/
├── app.scss                    # 主样式文件 (入口)
└── styles/                     # 样式模块目录
    ├── _variables.scss         # 全局变量
    ├── _mixins.scss            # Mixins 工具函数
    ├── _base.scss              # 基础样式
    ├── _header.scss            # 头部样式
    ├── _navigation.scss        # 导航卡片样式
    ├── _search.scss            # 搜索功能样式
    └── _footer.scss            # 页脚样式
```

## 🎨 模块说明

### 1. `_variables.scss` - 全局变量

定义所有全局变量,包括:

- **颜色**: 主题色、背景色、文字色
- **阴影**: 不同级别的阴影效果
- **圆角**: 各种圆角尺寸
- **过渡**: 动画过渡效果
- **字体**: 字体族定义
- **断点**: 响应式断点
- **Z-index**: 层级管理

**使用示例**:

```scss
.my-element {
  background: $primary-gradient;
  box-shadow: $shadow-hover;
  border-radius: $radius;
}
```

### 2. `_mixins.scss` - Mixins 工具函数

定义可复用的样式函数:

- **响应式断点**: `@include mobile`, `@include tablet`, `@include desktop`
- **渐变文字**: `@include gradient-text($gradient)`
- **毛玻璃效果**: `@include glass-effect($opacity)`
- **文本省略**: `@include text-ellipsis($lines)`
- **Flex 居中**: `@include flex-center`
- **绝对居中**: `@include absolute-center`

**使用示例**:

```scss
.my-card {
  @include glass-effect(0.8);

  @include tablet {
    padding: 10px;
  }
}

.title {
  @include gradient-text($primary-gradient);
  @include text-ellipsis(2);
}
```

### 3. `_base.scss` - 基础样式

- HTML/Body 基础样式
- 背景效果
- 链接样式
- 列表样式

### 4. `_header.scss` - 头部样式

- 固定头部
- Logo 样式
- 旋转动画

### 5. `_navigation.scss` - 导航卡片样式

- 导航分组
- 卡片样式
- 波浪动画
- 悬停效果
- 响应式布局

### 6. `_search.scss` - 搜索功能样式

- 搜索触发按钮
- 搜索弹窗
- 搜索结果列表
- 键盘导航样式

### 7. `_footer.scss` - 页脚样式

- 页脚布局和样式

## 🔧 使用方法

### 在组件中使用全局样式

全局样式已通过 `app.scss` 引入,所有组件都可以直接使用定义的类名。

### 在组件中使用 Scoped 样式

如果需要在 Svelte 组件中使用 SCSS:

```svelte
<style lang="scss">
  // 可以使用 SCSS 语法
  .my-component {
    &:hover {
      background: lighten($primary-color, 10%);
    }
  }
</style>
```

### 修改主题变量

编辑 `src/styles/_variables.scss` 文件:

```scss
// 修改主题色
$primary-color: #ff6b6b; // 改为红色主题
$primary-gradient: linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%);
```

## 📱 响应式设计

使用预定义的 mixins 实现响应式:

```scss
.my-element {
  padding: 20px;

  // 平板及以下
  @include tablet {
    padding: 15px;
  }

  // 手机
  @include mobile {
    padding: 10px;
  }

  // 仅 PC 端
  @include pc-only {
    max-width: 1200px;
  }
}
```

## 🎯 最佳实践

### 1. 使用变量

❌ 不好:

```scss
.button {
  background: #4facfe;
  border-radius: 16px;
}
```

✅ 好:

```scss
.button {
  background: $primary-color;
  border-radius: $radius;
}
```

### 2. 使用 Mixins

❌ 不好:

```scss
.card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}
```

✅ 好:

```scss
.card {
  @include glass-effect(0.8);
}
```

### 3. 嵌套规则

❌ 不好 (嵌套过深):

```scss
.nav {
  .item {
    .link {
      .icon {
        color: red;
      }
    }
  }
}
```

✅ 好 (保持浅层嵌套):

```scss
.nav-item {
  // ...
}

.nav-link {
  // ...
}

.nav-icon {
  color: red;
}
```

### 4. 模块化

- 每个功能模块独立一个文件
- 使用 `_` 前缀表示部分文件
- 在 `app.scss` 中统一导入

## 🔄 迁移说明

### 从 CSS 到 SCSS 的改进

1. **变量管理**: 所有颜色、尺寸统一管理
2. **代码复用**: 通过 mixins 减少重复代码
3. **嵌套语法**: 更清晰的层级关系
4. **模块化**: 按功能拆分,易于维护
5. **响应式**: 统一的断点管理

### 文件对比

**之前** (CSS):

```
src/
└── app.css  (700+ 行)
```

**现在** (SCSS):

```
src/
├── app.scss (20 行)
└── styles/
    ├── _variables.scss (30 行)
    ├── _mixins.scss (70 行)
    ├── _base.scss (50 行)
    ├── _header.scss (70 行)
    ├── _navigation.scss (200 行)
    ├── _search.scss (250 行)
    └── _footer.scss (10 行)
```

## 📚 参考资源

- [Sass 官方文档](https://sass-lang.com/)
- [Svelte SCSS 支持](https://svelte.dev/docs/faq#how-do-i-use-sass)
- [SCSS 最佳实践](https://sass-guidelin.es/)

---

**创建时间**: 2025-11-21
**维护者**: 项目团队

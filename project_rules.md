# Project Rules: Экосистема «Умный Потолок»

## 1. Концепция (Product Vision)
- **Тип:** Пошаговый Wizard-конструктор натяжных потолков.
- **Роли:** Клиент (Эконом/Профи), Монтажник (в будущем).
- **Режимы:**
  - `Economy`: Ограниченный выбор (только база).
  - `Advanced`: Полный доступ (Теневой, треки, световые линии).
  - `Designer`: Заглушка (Lead Magnet).
- **Цель:** Не просто посчитать, а продать "экспертность" и конвертировать в заявку.

## 2. Технический стек (Tech Stack)
- **Framework:** Next.js 14+ (App Router).
- **Styling:** Tailwind CSS (Strict Loft Design: Zinc/Slate/Orange).
- **State Management:** Zustand (храним чертеж и шаги визарда).
- **Canvas Core:** Native HTML5 Canvas + Custom Logic (React Ref).
- **Icons:** Lucide React.

## 3. Архитектура папок (Feature-Sliced Design Light)
- `src/features/room-designer/` -> Логика рисования (Canvas).
- `src/features/calculator/` -> Логика цен (Prices & Formulas).
- `src/features/wizard/` -> Оболочка шагов (Layout, Navigation).
- `src/config/` -> Константы (Цены, Типы профилей).

## 4. Дизайн-система (Loft Style)
- **Colors:**
  - Bg: `bg-slate-900` (Антрацит).
  - Accent: `text-orange-500` (Медь/Огонь).
  - Panel: `bg-slate-800/50` (Стекло).
- **UX:**
  - Кнопки крупные, удобные для пальца (Touch-first).
  - Inputs скрыты, появляются только при клике на элемент.
  - Анимация переходов между шагами.

## 5. Правила Кода (Code Standards)
- **Strict Types:** Никаких `any`. Всегда описываем интерфейсы (`interface Wall`).
- **Unit Logic:** Все размеры в коде — в сантиметрах (cm).
- **Responsiveness:** Сначала делаем удобно для мобилки, потом для ПК.
- **Git:** Коммитим каждую готовую фичу.

## 6. Roadmap (Short-term)
1. Создать Скелет Визарда (Steps Navigation).
2. Интегрировать `RoomCanvas` внутрь шага "Геометрия".
3. Реализовать переключение режимов (Эконом/Профи).
4. Создать логику "Выбор профиля" (StepProfile).
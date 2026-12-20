<template>
  <div class="toasts" role="status" aria-live="polite">
    <TransitionGroup name="toast">
      <div v-for="t in toasts" :key="t.id" class="toast">
        <AppIcon name="check" class="toast__icon" />
        <span>{{ t.message }}</span>
        <button v-if="t.action" class="toast__action" @click="t.action.run(); dismissToast(t.id)">
          {{ t.action.label }}
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup lang="ts">
const { toasts, dismissToast } = useUi()
</script>

<style scoped>
.toasts {
  position: fixed;
  left: 50%;
  bottom: max(20px, env(safe-area-inset-bottom));
  z-index: 100;
  display: grid;
  justify-items: center;
  gap: 8px;
  transform: translateX(-50%);
  pointer-events: none;
}
.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 10px 10px 16px;
  border-radius: var(--radius-pill);
  background: var(--night);
  color: oklch(97% 0.01 20);
  font-size: var(--step--1);
  font-weight: 500;
  box-shadow: var(--shadow-l);
  pointer-events: auto;
  white-space: nowrap;
}
.toast__icon { width: 18px; color: var(--accent-2); }
.toast__action {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  background: oklch(100% 0 0 / 0.12);
  font-weight: 600;
}
.toast__action:hover { background: oklch(100% 0 0 / 0.22); }
.toast:not(:has(.toast__action)) { padding-right: 18px; }

.toast-enter-active { transition: all 500ms var(--ease-spring); }
.toast-leave-active { transition: all 250ms var(--ease-out); }
.toast-enter-from { opacity: 0; transform: translateY(24px) scale(0.9); }
.toast-leave-to { opacity: 0; transform: scale(0.95); }
</style>

<template>
  <!-- Floating-label input: the label sits inside, then shrinks up once there's text or focus. -->
  <label class="f" :class="{ invalid: !!error, 'has-prefix': !!prefix }">
    <span v-if="prefix" class="f__prefix">{{ prefix }}</span>
    <input
      v-bind="$attrs"
      :id="id"
      :type="type"
      :value="modelValue"
      placeholder=" "
      :aria-invalid="!!error"
      :aria-describedby="error ? `${id}-err` : undefined"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      @blur="emit('blur')"
    />
    <span class="f__label">{{ label }}</span>
    <small v-if="error" :id="`${id}-err`" class="f__err">{{ error }}</small>
  </label>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{ id: string; label: string; modelValue?: string; error?: string; prefix?: string; type?: string }>(), { type: 'text' })
const emit = defineEmits<{ 'update:modelValue': [value: string]; blur: [] }>()
</script>

<style scoped>
.f { position: relative; display: block; }
.f input {
  width: 100%;
  height: 56px;
  padding: 22px 16px 6px;
  border: 1px solid var(--line);
  border-radius: var(--radius-s);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  transition: border-color var(--dur), box-shadow var(--dur);
}
.f input:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px color-mix(in oklch, var(--accent) 18%, transparent); }
.f.invalid input { border-color: oklch(58% 0.2 25); }
.f.has-prefix input { padding-left: 52px; }
.f__prefix { position: absolute; left: 16px; top: 22px; color: var(--ink-2); line-height: 1.6; }

.f__label {
  position: absolute;
  left: 16px;
  top: 17px;
  color: var(--mute);
  pointer-events: none;
  transform-origin: left top;
  transition: transform 250ms var(--ease-expo), color 250ms;
}
.f.has-prefix .f__label { left: 52px; }
.f input:focus ~ .f__label,
.f input:not(:placeholder-shown) ~ .f__label,
.f.has-prefix .f__label { transform: translateY(-10px) scale(0.76); }
.f input:focus ~ .f__label { color: var(--accent); }

.f__err { display: block; margin-top: 6px; color: oklch(55% 0.2 25); font-size: 12px; animation: err-in 300ms var(--ease-expo); }
@keyframes err-in { from { opacity: 0; transform: translateY(-4px); } }
</style>

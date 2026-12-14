import { prompts } from '../generic/index.mjs'
export function seedance(plan) {
  return prompts(plan, {
    limit: 30,
    note: 'BytePlus ModelArk · https://docs.byteplus.com/en/docs/modelark/seedance-2-5-prompt-guide',
    setting: (enabled) => 'API · `generate_audio=' + enabled + '`',
  })
}

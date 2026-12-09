import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// Estos tokens aplican a todo campo (inputs, select, datepicker), no solo a esta pantalla
export const SguPreset = definePreset(Aura, {
  semantic: {
    formField: {
      paddingX: '0.875rem',
      paddingY: '0.65rem',
      borderRadius: '0.5rem',
    },
    colorScheme: {
      light: {
        formField: {
          background: '{slate.100}',
          borderColor: '{slate.200}',
          hoverBorderColor: '{slate.300}',
          focusBorderColor: '{primary.600}',
          placeholderColor: '{slate.400}',
        },
      },
    },
  },
  components: {
    select: {
      overlay: {
        borderRadius: '0.75rem',
        shadow: '0 12px 28px -8px rgb(15 23 42 / 0.25)',
      },
    },
  },

  datatable: {
  headerCell: { background: '{slate.50}', color: '{slate.600}' },
  row: { hoverBackground: '{emerald.50}' },
},

});
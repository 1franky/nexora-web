import Box from '@mui/material/Box'

/**
 * Texto de botón que en móvil se acorta para que quepa junto al título de la
 * página. Quien lo use debe poner el texto completo en el aria-label del botón.
 */
export default function ResponsiveLabel({ full, short }: { full: string; short: string }) {
  return (
    <>
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        {full}
      </Box>
      <Box component="span" sx={{ display: { sm: 'none' } }}>
        {short}
      </Box>
    </>
  )
}

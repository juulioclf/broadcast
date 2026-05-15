import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#4338ca",
      light: "#6366f1",
      dark: "#3730a3",
      contrastText: "#ffffff",
    },
    background: {
      default: "#fafafa",
      paper: "#ffffff",
    },
    text: {
      primary: "#09090b",
      secondary: "#52525b",
      disabled: "#a1a1aa",
    },
    divider: "#e4e4e7",
    error: { main: "#dc2626" },
    warning: { main: "#d97706" },
    success: { main: "#16a34a" },
    info: { main: "#0284c7" },
  },
  typography: {
    fontFamily:
      '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: "-0.025em" },
    h2: { fontWeight: 700, letterSpacing: "-0.025em" },
    h3: { fontWeight: 700, letterSpacing: "-0.02em" },
    h4: { fontWeight: 600, letterSpacing: "-0.02em" },
    h5: { fontWeight: 600, letterSpacing: "-0.015em", fontSize: "1.125rem" },
    h6: { fontWeight: 600, fontSize: "1rem" },
    body1: { fontSize: "0.875rem" },
    body2: { fontSize: "0.8125rem" },
    caption: { fontSize: "0.75rem", color: "#71717a" },
    button: { fontWeight: 500 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFeatureSettings: '"cv11", "ss01"',
          textRendering: "optimizeLegibility",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 500,
          borderRadius: 6,
          paddingInline: 14,
        },
        sizeSmall: { paddingInline: 10, fontSize: "0.8125rem" },
        sizeLarge: { paddingInline: 18, fontSize: "0.9375rem" },
        containedPrimary: {
          boxShadow: "0 1px 2px rgba(67, 56, 202, 0.2)",
          "&:hover": { boxShadow: "0 1px 2px rgba(67, 56, 202, 0.3)" },
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 10,
          border: "1px solid #e4e4e7",
          boxShadow: "none",
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
        InputLabelProps: { shrink: true },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          backgroundColor: "#ffffff",
          fontSize: "0.875rem",
          "& fieldset": { borderColor: "#e4e4e7" },
          "&:hover fieldset": { borderColor: "#d4d4d8" },
          "&.Mui-focused fieldset": { borderWidth: 1, borderColor: "#4338ca" },
        },
        input: { padding: "10px 12px" },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          fontSize: "0.8125rem",
          fontWeight: 500,
          color: "#52525b",
          "&.MuiInputLabel-shrink": {
            transform: "translate(0, -22px) scale(1)",
            color: "#52525b",
          },
        },
        outlined: {
          backgroundColor: "transparent",
          "&.MuiInputLabel-shrink": {
            transform: "translate(0, -22px) scale(1)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500 },
        sizeSmall: { height: 22, fontSize: "0.75rem" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 12 },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { fontSize: "1rem", fontWeight: 600, padding: "20px 24px 8px" },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: { padding: "12px 24px" },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: "16px 24px 20px", gap: 8 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "0.75rem",
          backgroundColor: "#18181b",
          padding: "6px 10px",
        },
        arrow: { color: "#18181b" },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { fontSize: "0.8125rem", borderColor: "#f4f4f5" },
        head: {
          fontWeight: 600,
          fontSize: "0.75rem",
          color: "#71717a",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          backgroundColor: "#fafafa",
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          "&.Mui-selected": {
            backgroundColor: "#f4f4f5",
            "&:hover": { backgroundColor: "#e4e4e7" },
          },
        },
      },
    },
  },
});

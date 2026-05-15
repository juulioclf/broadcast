import { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
} from "@mui/material";
import toast from "react-hot-toast";
import { signIn, signUp } from "@/services/authService";
import { isValidEmail } from "@/utils/format";

type Mode = "login" | "register";

const friendlyError = (code: string): string => {
  if (code.includes("invalid-credential") || code.includes("wrong-password"))
    return "Email ou senha incorretos.";
  if (code.includes("user-not-found")) return "Usuário não encontrado.";
  if (code.includes("email-already-in-use")) return "Este email já está cadastrado.";
  if (code.includes("weak-password")) return "Senha muito curta (mínimo 6 caracteres).";
  if (code.includes("invalid-email")) return "Email inválido.";
  if (code.includes("network")) return "Falha de conexão. Verifique sua internet.";
  return "Algo deu errado. Tente novamente.";
};

export const AuthPage = () => {
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isRegister = mode === "register";

  const validate = (): string | null => {
    if (isRegister && name.trim().length < 2) return "Informe seu nome.";
    if (!isValidEmail(email)) return "Email inválido.";
    if (password.length < 6) return "A senha precisa ter ao menos 6 caracteres.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    if (validation) {
      setError(validation);
      return;
    }
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await signUp(email, password, name.trim());
        toast.success("Conta criada");
      } else {
        await signIn(email, password);
        toast.success("Bem-vindo");
      }
    } catch (err) {
      const code = (err as { code?: string })?.code ?? "";
      setError(friendlyError(code));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((m) => (m === "login" ? "register" : "login"));
    setError("");
  };

  return (
    <Box className="min-h-screen flex bg-white">
      <Box
        className="hidden lg:flex flex-1 flex-col justify-between p-12 text-white"
        sx={{
          background:
            "linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #4338ca 100%)",
        }}
      >
        <Box className="flex items-center gap-2">
          <Box className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center">
            <Box className="w-2 h-2 rounded-sm bg-white" />
          </Box>
          <Typography sx={{ fontWeight: 600, letterSpacing: "-0.01em" }}>
            Broadcast
          </Typography>
        </Box>

        <Box className="max-w-md">
          <Typography
            variant="h3"
            sx={{ color: "white", fontWeight: 700, mb: 2, lineHeight: 1.15 }}
          >
            Mensagens em escala,<br />sem perder o controle.
          </Typography>
          <Typography sx={{ color: "rgba(255,255,255,0.7)", fontSize: 15 }}>
            Organize conexões, contatos e disparos agendados num só lugar.
            Cada cliente com sua própria área isolada.
          </Typography>
        </Box>

        <Typography sx={{ color: "rgba(255,255,255,0.4)", fontSize: 12 }}>
          © {new Date().getFullYear()} Broadcast
        </Typography>
      </Box>

      <Box className="flex-1 flex items-center justify-center px-6 py-12">
        <Box className="w-full max-w-sm">
          <Typography
            variant="h4"
            sx={{ fontWeight: 700, letterSpacing: "-0.02em", mb: 1 }}
          >
            {isRegister ? "Criar conta" : "Entrar"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            {isRegister
              ? "Comece a organizar seus disparos em poucos segundos."
              : "Acesse sua conta para continuar."}
          </Typography>

          {error && (
            <Alert severity="error" variant="outlined" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <TextField
                fullWidth
                label="Nome"
                placeholder="Como podemos te chamar?"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            )}
            <TextField
              fullWidth
              label="Email"
              type="email"
              placeholder="voce@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <TextField
              fullWidth
              label="Senha"
              type="password"
              placeholder={isRegister ? "Mínimo 6 caracteres" : "••••••••"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{ mt: 1 }}
            >
              {loading
                ? isRegister
                  ? "Criando…"
                  : "Entrando…"
                : isRegister
                  ? "Criar conta"
                  : "Entrar"}
            </Button>
          </form>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 4, textAlign: "center" }}
          >
            {isRegister ? "Já tem uma conta? " : "Ainda não tem conta? "}
            <Link
              component="button"
              type="button"
              onClick={switchMode}
              sx={{ fontWeight: 500, textDecoration: "none" }}
            >
              {isRegister ? "Entrar" : "Criar conta"}
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

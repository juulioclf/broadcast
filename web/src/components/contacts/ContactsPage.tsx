import { useMemo, useState } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Skeleton,
  Alert,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  InputAdornment,
} from "@mui/material";
import {
  AddRounded,
  MoreHorizRounded,
  EditOutlined,
  DeleteOutlineRounded,
  SearchRounded,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { useContacts } from "@/hooks/useContacts";
import {
  createContact,
  updateContact,
  deleteContact,
} from "@/services/contactService";
import { useAuthStore } from "@/store/authStore";
import { useAppStore } from "@/store/appStore";
import { Contact, ContactFormData } from "@/types";
import { formatPhone, formatRelativeDate, isValidPhone, maskPhone } from "@/utils/format";

const ContactForm = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ContactFormData) => Promise<void>;
  initialData?: ContactFormData;
  loading: boolean;
}) => {
  const [name, setName] = useState(initialData?.name ?? "");
  const [phone, setPhone] = useState(
    initialData?.phone ? maskPhone(initialData.phone) : ""
  );
  const [touched, setTouched] = useState(false);

  const phoneValid = phone === "" || isValidPhone(phone);
  const nameValid = name.trim().length > 0;
  const showPhoneError = touched && phone !== "" && !phoneValid;

  const canSubmit = nameValid && isValidPhone(phone);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    await onSubmit({ name: name.trim(), phone });
    setName("");
    setPhone("");
    setTouched(false);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{initialData ? "Editar contato" : "Novo contato"}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 3 }}>
            <TextField
              autoFocus
              fullWidth
              label="Nome"
              placeholder="João Silva"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <TextField
              fullWidth
              label="Telefone"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
              onBlur={() => setTouched(true)}
              error={showPhoneError}
              helperText={
                showPhoneError
                  ? "Número inválido. Use DDD + 8 ou 9 dígitos."
                  : " "
              }
              inputProps={{ inputMode: "numeric" }}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || !canSubmit}>
            {loading ? "Salvando…" : initialData ? "Salvar" : "Adicionar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const Avatar = ({ name }: { name: string }) => (
  <Box
    sx={{
      width: 30,
      height: 30,
      borderRadius: 1,
      bgcolor: "#f4f4f5",
      color: "#52525b",
      fontSize: 12,
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {name.trim()[0]?.toUpperCase() ?? "?"}
  </Box>
);

export const ContactsPage = () => {
  const { user } = useAuthStore();
  const { selectedConnection } = useAppStore();
  const { contacts, loading, error } = useContacts(selectedConnection?.id ?? null);

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Contact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Contact | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{
    el: HTMLElement;
    contact: Contact;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.replace(/\D/g, "").includes(q.replace(/\D/g, ""))
    );
  }, [contacts, search]);

  const handleCreate = async (data: ContactFormData) => {
    if (!user || !selectedConnection) return;
    setSaving(true);
    try {
      await createContact(user.uid, selectedConnection.id, data);
      toast.success("Contato adicionado");
      setFormOpen(false);
    } catch {
      toast.error("Erro ao adicionar contato");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data: ContactFormData) => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await updateContact(editTarget.id, data);
      toast.success("Contato atualizado");
      setEditTarget(null);
    } catch {
      toast.error("Erro ao atualizar");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteContact(deleteTarget.id);
      toast.success("Contato excluído");
      setDeleteTarget(null);
    } catch {
      toast.error("Erro ao excluir");
    } finally {
      setSaving(false);
    }
  };

  if (!selectedConnection) {
    return (
      <Box
        className="flex flex-col items-center justify-center py-24 text-center rounded-xl"
        sx={{ border: "1px dashed #e4e4e7", bgcolor: "white" }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Selecione uma conexão
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Os contatos pertencem a uma conexão específica.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box className="flex items-end justify-between mb-6 gap-4">
        <Box>
          <Typography variant="h5">Contatos</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {selectedConnection.name} · {contacts.length}{" "}
            {contacts.length === 1 ? "contato" : "contatos"}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => setFormOpen(true)}
        >
          Novo contato
        </Button>
      </Box>

      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <TextField
        fullWidth
        size="small"
        placeholder="Buscar por nome ou número"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 3 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchRounded fontSize="small" sx={{ color: "#a1a1aa" }} />
            </InputAdornment>
          ),
        }}
        InputLabelProps={{ shrink: false }}
      />

      {loading ? (
        <Box className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              height={52}
              sx={{ borderRadius: 1.25 }}
            />
          ))}
        </Box>
      ) : filtered.length === 0 ? (
        <Box
          className="flex flex-col items-center justify-center py-20 text-center rounded-xl"
          sx={{ border: "1px dashed #e4e4e7", bgcolor: "white" }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {search ? "Nenhum resultado" : "Nenhum contato"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            {search
              ? "Tente outro termo de busca."
              : "Adicione contatos a esta conexão para começar."}
          </Typography>
          {!search && (
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => setFormOpen(true)}
            >
              Adicionar contato
            </Button>
          )}
        </Box>
      ) : (
        <TableContainer
          component={Paper}
          sx={{ border: "1px solid #e4e4e7", borderRadius: 2 }}
        >
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Contato</TableCell>
                <TableCell>Telefone</TableCell>
                <TableCell>Adicionado</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((c) => (
                <TableRow
                  key={c.id}
                  hover
                  sx={{ "&:last-child td": { border: 0 } }}
                >
                  <TableCell>
                    <Box className="flex items-center gap-2.5">
                      <Avatar name={c.name} />
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {c.name}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary", fontVariantNumeric: "tabular-nums" }}>
                    {formatPhone(c.phone)}
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>
                    {formatRelativeDate(c.createdAt)}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={(e) =>
                        setMenuAnchor({ el: e.currentTarget, contact: c })
                      }
                    >
                      <MoreHorizRounded fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Menu
        anchorEl={menuAnchor?.el}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
      >
        <MenuItem
          onClick={() => {
            setEditTarget(menuAnchor!.contact);
            setMenuAnchor(null);
          }}
          sx={{ fontSize: 13 }}
        >
          <EditOutlined fontSize="small" sx={{ mr: 1.5 }} /> Editar
        </MenuItem>
        <MenuItem
          onClick={() => {
            setDeleteTarget(menuAnchor!.contact);
            setMenuAnchor(null);
          }}
          sx={{ fontSize: 13, color: "error.main" }}
        >
          <DeleteOutlineRounded fontSize="small" sx={{ mr: 1.5 }} /> Excluir
        </MenuItem>
      </Menu>

      <ContactForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        loading={saving}
      />

      {editTarget && (
        <ContactForm
          open
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          initialData={{ name: editTarget.name, phone: editTarget.phone }}
          loading={saving}
        />
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Excluir contato?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            <strong>{deleteTarget?.name}</strong> será removido desta conexão.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setDeleteTarget(null)}
            disabled={saving}
            color="inherit"
          >
            Cancelar
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            disabled={saving}
          >
            {saving ? "Excluindo…" : "Excluir"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

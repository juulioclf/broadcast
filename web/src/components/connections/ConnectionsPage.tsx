import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Skeleton,
  Chip,
  Menu,
  MenuItem,
  Alert,
} from "@mui/material";
import {
  AddRounded,
  MoreHorizRounded,
  EditOutlined,
  DeleteOutlineRounded,
  CheckRounded,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { useConnections } from "@/hooks/useConnections";
import {
  createConnection,
  updateConnection,
  deleteConnection,
} from "@/services/connectionService";
import { useAuthStore } from "@/store/authStore";
import { useAppStore } from "@/store/appStore";
import { Connection, ConnectionFormData } from "@/types";
import { formatRelativeDate } from "@/utils/format";

const ConnectionForm = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ConnectionFormData) => Promise<void>;
  initialData?: ConnectionFormData;
  loading: boolean;
}) => {
  const [name, setName] = useState(initialData?.name ?? "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onSubmit({ name });
    setName("");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{initialData ? "Editar conexão" : "Nova conexão"}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              autoFocus
              fullWidth
              label="Nome"
              placeholder="Ex: WhatsApp Vendas"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: "block" }}>
              Um nome para identificar este canal de envio.
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={loading || !name.trim()}>
            {loading ? "Salvando…" : initialData ? "Salvar" : "Criar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const ConnectionCard = ({
  connection,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: {
  connection: Connection;
  isSelected: boolean;
  onSelect: (c: Connection) => void;
  onEdit: (c: Connection) => void;
  onDelete: (c: Connection) => void;
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  return (
    <Card
      sx={{
        p: 0,
        cursor: "pointer",
        transition: "all 120ms ease",
        borderColor: isSelected ? "primary.main" : undefined,
        boxShadow: isSelected
          ? "0 0 0 1px rgba(67, 56, 202, 0.4)"
          : undefined,
        "&:hover": { borderColor: isSelected ? "primary.main" : "#d4d4d8" },
      }}
      onClick={() => onSelect(connection)}
    >
      <Box className="px-4 py-3.5 flex items-start gap-3">
        <Box className="flex-1 min-w-0">
          <Box className="flex items-center gap-2 mb-0.5">
            <Typography
              variant="body1"
              sx={{ fontWeight: 600 }}
              noWrap
            >
              {connection.name}
            </Typography>
            {isSelected && (
              <Chip
                size="small"
                label="Ativa"
                color="primary"
                icon={<CheckRounded sx={{ fontSize: 12 }} />}
                sx={{ height: 18, fontSize: 10, fontWeight: 600 }}
              />
            )}
          </Box>
          <Typography variant="caption" color="text.secondary">
            Criada {formatRelativeDate(connection.createdAt)}
          </Typography>
        </Box>
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setAnchorEl(e.currentTarget);
          }}
        >
          <MoreHorizRounded fontSize="small" />
        </IconButton>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        onClick={(e) => e.stopPropagation()}
      >
        <MenuItem
          onClick={() => {
            onEdit(connection);
            setAnchorEl(null);
          }}
          sx={{ fontSize: 13 }}
        >
          <EditOutlined fontSize="small" sx={{ mr: 1.5 }} />
          Renomear
        </MenuItem>
        <MenuItem
          onClick={() => {
            onDelete(connection);
            setAnchorEl(null);
          }}
          sx={{ fontSize: 13, color: "error.main" }}
        >
          <DeleteOutlineRounded fontSize="small" sx={{ mr: 1.5 }} />
          Excluir
        </MenuItem>
      </Menu>
    </Card>
  );
};

export const ConnectionsPage = () => {
  const { user } = useAuthStore();
  const { connections, loading, error } = useConnections();
  const { selectedConnection, setSelectedConnection } = useAppStore();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Connection | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Connection | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (data: ConnectionFormData) => {
    if (!user) return;
    setSaving(true);
    try {
      await createConnection(user.uid, data);
      toast.success("Conexão criada");
      setFormOpen(false);
    } catch {
      toast.error("Erro ao criar conexão");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data: ConnectionFormData) => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await updateConnection(editTarget.id, data);
      if (selectedConnection?.id === editTarget.id) {
        setSelectedConnection({ ...selectedConnection, ...data });
      }
      toast.success("Conexão atualizada");
      setEditTarget(null);
    } catch {
      toast.error("Erro ao atualizar");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || !user) return;
    setSaving(true);
    try {
      await deleteConnection(user.uid, deleteTarget.id);
      if (selectedConnection?.id === deleteTarget.id) {
        setSelectedConnection(null);
      }
      toast.success("Conexão excluída");
      setDeleteTarget(null);
    } catch {
      toast.error("Erro ao excluir");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <Box className="flex items-end justify-between mb-6 gap-4">
        <Box>
          <Typography variant="h5">Conexões</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Selecione uma conexão para gerenciar contatos e mensagens dela.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => setFormOpen(true)}
        >
          Nova conexão
        </Button>
      </Box>

      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="rectangular" height={72} sx={{ borderRadius: 1.25 }} />
          ))}
        </Box>
      ) : connections.length === 0 ? (
        <Box
          className="flex flex-col items-center justify-center py-20 text-center rounded-xl"
          sx={{ border: "1px dashed #e4e4e7", bgcolor: "white" }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Você ainda não criou conexões
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            Comece criando seu primeiro canal de envio.
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddRounded />}
            onClick={() => setFormOpen(true)}
          >
            Criar conexão
          </Button>
        </Box>
      ) : (
        <Box className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {connections.map((c) => (
            <ConnectionCard
              key={c.id}
              connection={c}
              isSelected={selectedConnection?.id === c.id}
              onSelect={setSelectedConnection}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </Box>
      )}

      <ConnectionForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        loading={saving}
      />

      {editTarget && (
        <ConnectionForm
          open
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          initialData={{ name: editTarget.name }}
          loading={saving}
        />
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Excluir conexão?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Ao excluir <strong>{deleteTarget?.name}</strong>, todos os contatos e
            mensagens vinculados também serão removidos. Esta ação é
            irreversível.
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

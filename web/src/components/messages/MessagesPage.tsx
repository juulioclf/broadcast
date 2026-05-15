import { useMemo, useState } from "react";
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
  Alert,
  Menu,
  MenuItem,
  Chip,
  ToggleButtonGroup,
  ToggleButton,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  Tooltip,
} from "@mui/material";
import {
  AddRounded,
  SendRounded,
  MoreHorizRounded,
  EditOutlined,
  DeleteOutlineRounded,
  ScheduleRounded,
  CheckCircleRounded,
  SearchRounded,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs, { Dayjs } from "dayjs";
import "dayjs/locale/pt-br";
import toast from "react-hot-toast";
import { useMessages } from "@/hooks/useMessages";
import { useContacts } from "@/hooks/useContacts";
import {
  createMessage,
  updateMessage,
  deleteMessage,
} from "@/services/messageService";
import { useAuthStore } from "@/store/authStore";
import { useAppStore } from "@/store/appStore";
import {
  Message as MessageType,
  MessageFormData,
  MessageStatus,
  Contact,
} from "@/types";
import { formatDate } from "@/utils/format";

type FilterValue = "all" | MessageStatus;

const ContactSelector = ({
  contacts,
  selected,
  onChange,
}: {
  contacts: Contact[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) => {
  const [search, setSearch] = useState("");
  const filtered = useMemo(
    () =>
      contacts.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
      ),
    [contacts, search]
  );

  const allSelected =
    selected.length === contacts.length && contacts.length > 0;
  const someSelected = selected.length > 0 && !allSelected;

  const toggleAll = () => {
    onChange(allSelected ? [] : contacts.map((c) => c.id));
  };

  const toggleOne = (id: string) => {
    onChange(
      selected.includes(id)
        ? selected.filter((s) => s !== id)
        : [...selected, id]
    );
  };

  return (
    <Box
      sx={{
        border: "1px solid #e4e4e7",
        borderRadius: 1.5,
        bgcolor: "#fafafa",
      }}
    >
      <Box sx={{ p: 1, borderBottom: "1px solid #e4e4e7" }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Buscar contato"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" sx={{ color: "#a1a1aa" }} />
              </InputAdornment>
            ),
          }}
          InputLabelProps={{ shrink: false }}
        />
      </Box>

      {contacts.length > 0 && (
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "#fff",
            borderBottom: "1px solid #e4e4e7",
          }}
        >
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={allSelected}
                indeterminate={someSelected}
                onChange={toggleAll}
              />
            }
            label={
              <Typography variant="caption" sx={{ fontWeight: 500 }}>
                Selecionar todos
              </Typography>
            }
          />
          <Typography variant="caption" color="text.secondary">
            {selected.length}/{contacts.length}
          </Typography>
        </Box>
      )}

      <Box sx={{ maxHeight: 200, overflowY: "auto", bgcolor: "white" }}>
        {filtered.length === 0 ? (
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Typography variant="caption" color="text.secondary">
              Nenhum contato encontrado
            </Typography>
          </Box>
        ) : (
          filtered.map((c) => (
            <Box
              key={c.id}
              onClick={() => toggleOne(c.id)}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                py: 0.75,
                cursor: "pointer",
                "&:hover": { bgcolor: "#fafafa" },
              }}
            >
              <Checkbox
                size="small"
                checked={selected.includes(c.id)}
                sx={{ p: 0.5 }}
              />
              <Typography variant="body2" sx={{ flex: 1 }} noWrap>
                {c.name}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {c.phone}
              </Typography>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
};

const MessageForm = ({
  open,
  onClose,
  onSubmit,
  initialData,
  loading,
  contacts,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: MessageFormData) => Promise<void>;
  initialData?: MessageFormData;
  loading: boolean;
  contacts: Contact[];
}) => {
  const [content, setContent] = useState(initialData?.content ?? "");
  const [contactIds, setContactIds] = useState<string[]>(
    initialData?.contactIds ?? []
  );
  const [scheduledAt, setScheduledAt] = useState<Dayjs | null>(
    initialData?.scheduledAt ? dayjs(initialData.scheduledAt) : null
  );
  const [isScheduled, setIsScheduled] = useState(
    initialData?.scheduledAt != null
  );

  const canSubmit =
    content.trim().length > 0 &&
    contactIds.length > 0 &&
    (!isScheduled ||
      (scheduledAt !== null && scheduledAt.isAfter(dayjs())));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    await onSubmit({
      content,
      contactIds,
      scheduledAt: isScheduled && scheduledAt ? scheduledAt.toDate() : null,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {initialData ? "Editar mensagem" : "Nova mensagem"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 3 }}>
            <Box>
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 1 }}
              >
                DESTINATÁRIOS
              </Typography>
              {contacts.length === 0 ? (
                <Alert severity="warning" variant="outlined">
                  Você precisa cadastrar contatos antes de criar mensagens.
                </Alert>
              ) : (
                <ContactSelector
                  contacts={contacts}
                  selected={contactIds}
                  onChange={setContactIds}
                />
              )}
            </Box>

            <TextField
              fullWidth
              multiline
              minRows={4}
              maxRows={8}
              label="Mensagem"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Escreva o texto da mensagem…"
              required
            />

            <Box>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={isScheduled}
                    onChange={(e) => {
                      setIsScheduled(e.target.checked);
                      if (e.target.checked && !scheduledAt) {
                        setScheduledAt(dayjs().add(1, "hour").startOf("minute"));
                      }
                      if (!e.target.checked) setScheduledAt(null);
                    }}
                  />
                }
                label={
                  <Typography variant="body2">
                    Agendar para enviar depois
                  </Typography>
                }
                sx={{ mb: isScheduled ? 1.5 : 0 }}
              />

              {isScheduled && (
                <LocalizationProvider
                  dateAdapter={AdapterDayjs}
                  adapterLocale="pt-br"
                >
                  <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
                    <DatePicker
                      label="Data"
                      value={scheduledAt}
                      onChange={(d) => {
                        if (!d) return setScheduledAt(null);
                        const base = scheduledAt ?? dayjs().add(1, "hour");
                        setScheduledAt(
                          d.hour(base.hour()).minute(base.minute()).second(0)
                        );
                      }}
                      minDate={dayjs().startOf("day")}
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          required: true,
                          size: "small",
                          sx: { flex: "1 1 60%", minWidth: 180 },
                        },
                      }}
                    />
                    <TimePicker
                      label="Hora"
                      value={scheduledAt}
                      onChange={(t) => {
                        if (!t) return;
                        const base = scheduledAt ?? dayjs();
                        setScheduledAt(
                          base.hour(t.hour()).minute(t.minute()).second(0)
                        );
                      }}
                      ampm={false}
                      slotProps={{
                        textField: {
                          required: true,
                          size: "small",
                          sx: { flex: "1 1 30%", minWidth: 120 },
                        },
                      }}
                    />
                  </Box>
                  {scheduledAt && scheduledAt.isBefore(dayjs()) && (
                    <Typography
                      variant="caption"
                      color="error"
                      sx={{ mt: 1, display: "block" }}
                    >
                      A data/hora precisa ser no futuro.
                    </Typography>
                  )}
                </LocalizationProvider>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading} color="inherit">
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !canSubmit}
            startIcon={isScheduled ? <ScheduleRounded /> : <SendRounded />}
          >
            {loading
              ? "Salvando…"
              : isScheduled
                ? "Agendar"
                : initialData
                  ? "Salvar"
                  : "Enviar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

const StatusBadge = ({ status }: { status: MessageStatus }) => {
  if (status === "scheduled") {
    return (
      <Chip
        size="small"
        icon={<ScheduleRounded sx={{ fontSize: 12 }} />}
        label="Agendada"
        sx={{
          bgcolor: "#fef3c7",
          color: "#92400e",
          fontWeight: 600,
          height: 22,
          fontSize: 11,
          "& .MuiChip-icon": { color: "#92400e" },
        }}
      />
    );
  }
  return (
    <Chip
      size="small"
      icon={<CheckCircleRounded sx={{ fontSize: 12 }} />}
      label="Enviada"
      sx={{
        bgcolor: "#dcfce7",
        color: "#166534",
        fontWeight: 600,
        height: 22,
        fontSize: 11,
        "& .MuiChip-icon": { color: "#166534" },
      }}
    />
  );
};

const MessageCard = ({
  message,
  contacts,
  onEdit,
  onDelete,
}: {
  message: MessageType;
  contacts: Contact[];
  onEdit: (m: MessageType) => void;
  onDelete: (m: MessageType) => void;
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const recipients = useMemo(
    () => contacts.filter((c) => message.contactIds.includes(c.id)),
    [contacts, message.contactIds]
  );

  const recipientLabel = recipients.length
    ? recipients
        .slice(0, 3)
        .map((c) => c.name)
        .join(", ") + (recipients.length > 3 ? ` +${recipients.length - 3}` : "")
    : `${message.contactIds.length} contato(s)`;

  return (
    <Card sx={{ p: 0 }}>
      <Box sx={{ p: 2.5 }}>
        <Box className="flex items-start justify-between gap-2 mb-2">
          <Box className="flex items-center gap-2">
            <StatusBadge status={message.status} />
            <Typography variant="caption" color="text.secondary">
              {message.status === "scheduled"
                ? `Para ${formatDate(message.scheduledAt)}`
                : formatDate(message.sentAt ?? message.createdAt)}
            </Typography>
          </Box>
          <IconButton
            size="small"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <MoreHorizRounded fontSize="small" />
          </IconButton>
        </Box>

        <Typography
          variant="body2"
          className="line-clamp-3"
          sx={{ color: "#27272a", whiteSpace: "pre-wrap", mb: 1.5 }}
        >
          {message.content}
        </Typography>

        <Tooltip title={recipients.map((r) => r.name).join(", ") || ""}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block" }}
            noWrap
          >
            Para: {recipientLabel}
          </Typography>
        </Tooltip>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem
          onClick={() => {
            onEdit(message);
            setAnchorEl(null);
          }}
          sx={{ fontSize: 13 }}
        >
          <EditOutlined fontSize="small" sx={{ mr: 1.5 }} /> Editar
        </MenuItem>
        <MenuItem
          onClick={() => {
            onDelete(message);
            setAnchorEl(null);
          }}
          sx={{ fontSize: 13, color: "error.main" }}
        >
          <DeleteOutlineRounded fontSize="small" sx={{ mr: 1.5 }} /> Excluir
        </MenuItem>
      </Menu>
    </Card>
  );
};

export const MessagesPage = () => {
  const { user } = useAuthStore();
  const { selectedConnection } = useAppStore();
  const [filter, setFilter] = useState<FilterValue>("all");

  const { messages, loading, error } = useMessages(
    selectedConnection?.id ?? null,
    filter
  );
  const { contacts } = useContacts(selectedConnection?.id ?? null);

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MessageType | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MessageType | null>(null);
  const [saving, setSaving] = useState(false);

  const handleCreate = async (data: MessageFormData) => {
    if (!user || !selectedConnection) return;
    setSaving(true);
    try {
      await createMessage(user.uid, selectedConnection.id, data);
      toast.success(data.scheduledAt ? "Mensagem agendada" : "Mensagem enviada");
      setFormOpen(false);
    } catch {
      toast.error("Erro ao salvar mensagem");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (data: MessageFormData) => {
    if (!editTarget) return;
    setSaving(true);
    try {
      await updateMessage(editTarget.id, data);
      toast.success("Mensagem atualizada");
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
      await deleteMessage(deleteTarget.id);
      toast.success("Mensagem excluída");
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
          As mensagens são gerenciadas por conexão.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box className="flex items-end justify-between mb-6 gap-4 flex-wrap">
        <Box>
          <Typography variant="h5">Mensagens</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {selectedConnection.name} · {messages.length}{" "}
            {messages.length === 1 ? "mensagem" : "mensagens"}
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => setFormOpen(true)}
        >
          Nova mensagem
        </Button>
      </Box>

      <Box sx={{ mb: 3, display: "flex", alignItems: "center", gap: 2 }}>
        <ToggleButtonGroup
          value={filter}
          exclusive
          onChange={(_, v) => v && setFilter(v)}
          size="small"
          sx={{
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontSize: 12,
              fontWeight: 500,
              px: 1.75,
              py: 0.5,
              border: "1px solid #e4e4e7",
              color: "text.secondary",
              "&.Mui-selected": {
                bgcolor: "white",
                color: "text.primary",
                fontWeight: 600,
                boxShadow: "inset 0 0 0 1px #d4d4d8",
              },
            },
          }}
        >
          <ToggleButton value="all">Todas</ToggleButton>
          <ToggleButton value="sent">Enviadas</ToggleButton>
          <ToggleButton value="scheduled">Agendadas</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              height={130}
              sx={{ borderRadius: 1.25 }}
            />
          ))}
        </Box>
      ) : messages.length === 0 ? (
        <Box
          className="flex flex-col items-center justify-center py-20 text-center rounded-xl"
          sx={{ border: "1px dashed #e4e4e7", bgcolor: "white" }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {filter === "all"
              ? "Nenhuma mensagem ainda"
              : filter === "sent"
                ? "Nenhuma mensagem enviada"
                : "Nenhuma mensagem agendada"}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
            {filter === "all"
              ? "Crie sua primeira mensagem para esta conexão."
              : "Mude o filtro ou crie uma nova mensagem."}
          </Typography>
          {filter === "all" && (
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => setFormOpen(true)}
            >
              Criar mensagem
            </Button>
          )}
        </Box>
      ) : (
        <Box className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {messages.map((m) => (
            <MessageCard
              key={m.id}
              message={m}
              contacts={contacts}
              onEdit={setEditTarget}
              onDelete={setDeleteTarget}
            />
          ))}
        </Box>
      )}

      <MessageForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleCreate}
        loading={saving}
        contacts={contacts}
      />

      {editTarget && (
        <MessageForm
          open
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          initialData={{
            content: editTarget.content,
            contactIds: editTarget.contactIds,
            scheduledAt: editTarget.scheduledAt?.toDate() ?? null,
          }}
          loading={saving}
          contacts={contacts}
        />
      )}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Excluir mensagem?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Esta ação não pode ser desfeita.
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

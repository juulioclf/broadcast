import { useState } from "react";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  PeopleAltOutlined,
  SendOutlined,
  AccountTreeOutlined,
  Menu as MenuIcon,
  LogoutOutlined,
} from "@mui/icons-material";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import toast from "react-hot-toast";
import { signOut } from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { useAppStore } from "@/store/appStore";

const DRAWER_WIDTH = 232;

const navItems = [
  { label: "Conexões", icon: <AccountTreeOutlined fontSize="small" />, path: "/connections" },
  { label: "Contatos", icon: <PeopleAltOutlined fontSize="small" />, path: "/contacts" },
  { label: "Mensagens", icon: <SendOutlined fontSize="small" />, path: "/messages" },
];

const Logo = () => (
  <Box className="flex items-center gap-2">
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: 1.5,
        background: "linear-gradient(135deg, #4338ca 0%, #6366f1 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box sx={{ width: 8, height: 8, borderRadius: 0.5, bgcolor: "white" }} />
    </Box>
    <Typography sx={{ fontWeight: 600, letterSpacing: "-0.015em" }}>
      Broadcast
    </Typography>
  </Box>
);

export const MainLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { selectedConnection } = useAppStore();

  const handleSignOut = async () => {
    setAnchorEl(null);
    await signOut();
    toast.success("Sessão encerrada");
  };

  const initials = (user?.displayName || user?.email || "?")
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const drawerContent = (
    <Box className="flex flex-col h-full bg-white">
      <Box className="px-5 py-4">
        <Logo />
      </Box>
      <Divider />

      {selectedConnection && (
        <Box
          className="mx-3 mt-3 px-3 py-2 rounded-md"
          sx={{ bgcolor: "#f4f4f5", border: "1px solid #e4e4e7" }}
        >
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: "#71717a",
              textTransform: "uppercase",
            }}
          >
            Conexão ativa
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontWeight: 500, mt: 0.25 }}
            noWrap
          >
            {selectedConnection.name}
          </Typography>
        </Box>
      )}

      <List className="flex-1 px-2 py-3" sx={{ "& .MuiListItemButton-root": { mb: 0.5 } }}>
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path);
          return (
            <ListItemButton
              key={item.path}
              selected={isActive}
              onClick={() => {
                navigate(item.path);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{ py: 0.75 }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 30,
                  color: isActive ? "primary.main" : "text.secondary",
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? "text.primary" : "text.secondary",
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider />
      <Box
        className="px-3 py-3 flex items-center gap-2 cursor-pointer hover:bg-zinc-50"
        onClick={(e) => setAnchorEl(e.currentTarget)}
      >
        <Box
          sx={{
            width: 30,
            height: 30,
            borderRadius: 1,
            bgcolor: "#18181b",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {initials}
        </Box>
        <Box className="flex-1 min-w-0">
          <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
            {user?.displayName || "Conta"}
          </Typography>
          <Typography
            sx={{ fontSize: 11, color: "#a1a1aa" }}
            noWrap
          >
            {user?.email}
          </Typography>
        </Box>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        transformOrigin={{ horizontal: "left", vertical: "bottom" }}
        anchorOrigin={{ horizontal: "left", vertical: "top" }}
      >
        <MenuItem
          onClick={handleSignOut}
          sx={{ color: "error.main", fontSize: 13 }}
        >
          <LogoutOutlined fontSize="small" sx={{ mr: 1 }} />
          Sair
        </MenuItem>
      </Menu>
    </Box>
  );

  return (
    <Box className="flex min-h-screen" sx={{ bgcolor: "#fafafa" }}>
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              border: "none",
              borderRight: "1px solid #e4e4e7",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      <Box className="flex-1 flex flex-col min-w-0">
        {isMobile && (
          <AppBar
            position="sticky"
            elevation={0}
            sx={{
              bgcolor: "white",
              color: "text.primary",
              borderBottom: "1px solid #e4e4e7",
            }}
          >
            <Toolbar sx={{ minHeight: 56 }}>
              <IconButton
                onClick={() => setMobileOpen(true)}
                edge="start"
                sx={{ mr: 1 }}
              >
                <MenuIcon />
              </IconButton>
              <Logo />
            </Toolbar>
          </AppBar>
        )}

        <Box className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

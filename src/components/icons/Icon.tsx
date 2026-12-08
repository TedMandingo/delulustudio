import React from 'react';
import {
  Sun,
  Moon,
  LayoutGrid,
  Target,
  BookOpen,
  MessageSquareQuote,
  Compass,
  FileSignature,
  FolderOpen,
  Calendar,
  Timer,
  Receipt,
  Bot,
  Contact,
  Globe,
  Send,
  Home,
  Search,
  Kanban,
  CalendarClock,
  Users,
  User,
  FolderKanban,
  ListChecks,
  Tag,
  FileText,
  ArrowLeft,
  HelpCircle,
  Settings,
  ArrowRight,
  Plus,
  ChevronDown,
  ChevronRight,
  X,
  Check,
  Play,
  Pause,
  Square,
  Eye,
  EyeOff,
  Trash2,
  Archive,
  Sparkles,
  Command,
  MoreHorizontal,
  ExternalLink,
  Clock,
  DollarSign,
  Filter,
  AlertCircle,
  RefreshCw,
  Copy,
  Download,
  Upload,
  MessageSquare,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  type LucideProps,
} from 'lucide-react';
import { size as sizeTokens } from '../../theme/tokens';

const iconMap = {
  Sun,
  Moon,
  LayoutGrid,
  Target,
  BookOpen,
  MessageSquareQuote,
  Compass,
  FileSignature,
  FolderOpen,
  Calendar,
  Timer,
  Receipt,
  Bot,
  Contact,
  Globe,
  Send,
  Home,
  Search,
  Kanban,
  CalendarClock,
  Users,
  User,
  FolderKanban,
  ListChecks,
  Tag,
  FileText,
  ArrowLeft,
  HelpCircle,
  Settings,
  ArrowRight,
  Plus,
  ChevronDown,
  ChevronRight,
  X,
  Check,
  Play,
  Pause,
  Square,
  Eye,
  EyeOff,
  Trash2,
  Archive,
  Sparkles,
  Command,
  MoreHorizontal,
  ExternalLink,
  Clock,
  DollarSign,
  Filter,
  AlertCircle,
  RefreshCw,
  Copy,
  Download,
  Upload,
  MessageSquare,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
} as const;

export type IconName = keyof typeof iconMap;

export interface IconProps extends Omit<LucideProps, 'ref'> {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = sizeTokens.iconSize,
  color = 'currentColor',
  strokeWidth = sizeTokens.iconStrokeWidth,
  style,
  ...rest
}) => {
  const Component = iconMap[name];
  return (
    <Component
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      style={{
        display: 'block',
        flexShrink: 0,
        ...style,
      }}
      aria-hidden={rest['aria-label'] ? undefined : true}
      {...rest}
    />
  );
};

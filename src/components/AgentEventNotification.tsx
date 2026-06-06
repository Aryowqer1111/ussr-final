import React from "react";
import { motion } from "motion/react";
import { 
  FileText, 
  AlertTriangle, 
  Eye, 
  TrendingUp, 
  Coins, 
  ShieldAlert, 
  Bell, 
  UserCheck,
  Flame,
  ChevronRight
} from "lucide-react";
import { AgentNotification } from "../types";

interface AgentEventNotificationProps {
  notification: AgentNotification;
  onMarkAsRead?: (id: string) => void;
  onFocusAgent?: (agentId: string) => void;
}

export const AgentEventNotification: React.FC<AgentEventNotificationProps> = ({
  notification,
  onMarkAsRead,
  onFocusAgent
}) => {
  const isUnread = notification.status === 'unread';

  // Customize layout colors & badges according to the party activity type
  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'denunciation':
        return {
          bg: "bg-red-50/95 hover:bg-red-100/80 border-red-200 hover:border-red-400",
          accentColor: "text-red-700 bg-red-100",
          icon: ShieldAlert,
          badge: "Секретный рапорт",
          classification: "КАТЕГОРИЯ: ОСОБАЯ ВАЖНОСТЬ (КГБ)",
        };
      case 'intrigue':
        return {
          bg: "bg-amber-50/95 hover:bg-amber-100/80 border-amber-200 hover:border-amber-400",
          accentColor: "text-amber-700 bg-amber-100",
          icon: Eye,
          badge: "Кулуарная коалиция",
          classification: "КАТЕГОРИЯ: СЛУЖЕБНОЕ ПОЛЬЗОВАНИЕ",
        };
      case 'request':
        return {
          bg: "bg-blue-50/95 hover:bg-blue-100/80 border-blue-200 hover:border-blue-400",
          accentColor: "text-blue-700 bg-blue-100",
          icon: Coins,
          badge: "Лоббирование ресурсов",
          classification: "ВЕДОМСТВЕННАЯ ПЕРЕПИСКА",
        };
      case 'promotion':
        return {
          bg: "bg-emerald-50/95 hover:bg-emerald-100/80 border-emerald-200 hover:border-emerald-400",
          accentColor: "text-emerald-700 bg-emerald-100",
          icon: TrendingUp,
          badge: "Аппаратный рост",
          classification: "ОРГРАБОТА И КАДРЫ",
        };
      case 'rivalry':
        return {
          bg: "bg-rose-50/95 hover:bg-rose-100/80 border-rose-200 hover:border-rose-400",
          accentColor: "text-rose-700 bg-rose-100",
          icon: Flame,
          badge: "Противостояние",
          classification: "ВНУТРИПАРТИЙНЫЕ РАЗНОГЛАСИЯ",
        };
      case 'info':
      default:
        return {
          bg: "bg-gray-50 hover:bg-gray-100 border-gray-200 hover:border-gray-400",
          accentColor: "text-gray-700 bg-gray-100",
          icon: Bell,
          badge: "Партийная хроника",
          classification: "ИНФОРМАЦИОННОЕ СООБЩЕНИЕ",
        };
    }
  };

  const config = getTypeConfig(notification.type);
  const IconComponent = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10, y: 5 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 10, y: -5 }}
      whileHover={{ y: -1 }}
      className={`border-2 p-4 transition-all duration-150 relative flex flex-col justify-between overflow-hidden shadow-sm ${config.bg} ${isUnread ? 'ring-1 ring-red-500/20' : ''}`}
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Red unread corner tag */}
      {isUnread && (
        <div className="absolute top-0 right-0 w-3 h-3 bg-red-600 rounded-bl" title="Новое донесение" />
      )}

      {/* Retro Typewriter Classification Bar */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">
        <span className="font-mono text-[9px] uppercase tracking-wider font-extrabold opacity-60">
          💼 {config.classification}
        </span>
        <span className="font-mono text-[9px] font-extrabold text-gray-500 bg-gray-200 px-1.5 py-0.5 rounded">
          НЕДЕЛЯ {notification.week} • МЕСЯЦ {notification.month} • {notification.year} Г.
        </span>
      </div>

      <div className="flex gap-4 items-start">
        <div className={`p-2.5 rounded shrink-0 border border-current/10 ${config.accentColor}`}>
          <IconComponent className="w-5 h-5" />
        </div>
        
        <div className="flex-1 space-y-1">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <h4 className="text-sm font-semibold text-gray-900 font-serif tracking-tight">
              {notification.title}
            </h4>
            <span className={`text-[9px] px-2 py-0.5 font-bold uppercase tracking-wide rounded ${config.accentColor}`}>
              {config.badge}
            </span>
          </div>

          <p className="text-xs text-gray-700 leading-relaxed font-sans font-medium">
            {notification.description}
          </p>

          <div className="pt-2 flex items-center justify-between text-[10px] text-gray-500 font-bold border-t border-dashed border-gray-200 mt-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-600" />
              <span className="hover:underline cursor-pointer text-gray-800" onClick={() => onFocusAgent?.(notification.agentId)}>
                {notification.agentName} ({notification.agentPosition})
              </span>
            </div>

            <div className="flex gap-2">
              {onFocusAgent && (
                <button
                  onClick={() => onFocusAgent(notification.agentId)}
                  className="flex items-center gap-0.5 text-gray-600 hover:text-black hover:underline cursor-pointer uppercase text-[9px] transition-colors"
                >
                  Досье <ChevronRight className="w-3 h-3" />
                </button>
              )}
              {isUnread && onMarkAsRead && (
                <button
                  onClick={() => onMarkAsRead(notification.id)}
                  className="text-red-700 hover:text-red-900 hover:underline uppercase text-[9px] font-black cursor-pointer transition-colors"
                >
                  Ознакомлен [X]
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

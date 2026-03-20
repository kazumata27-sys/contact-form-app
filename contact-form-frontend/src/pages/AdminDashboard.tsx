import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  listContacts,
  markAsRead,
  markAsUnread,
  deleteContact,
  type Contact,
} from "@/lib/api";
import {
  Inbox,
  Mail,
  MailOpen,
  Trash2,
  RefreshCw,
  Eye,
  X,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminDashboard() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listContacts(0, 100);
      setContacts(data.contacts);
      setTotal(data.total);
    } catch (err) {
      console.error("Failed to fetch contacts:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleMarkAsRead = async (id: number) => {
    await markAsRead(id);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_read: true } : c))
    );
    if (selectedContact?.id === id) {
      setSelectedContact((prev) => prev ? { ...prev, is_read: true } : null);
    }
  };

  const handleMarkAsUnread = async (id: number) => {
    await markAsUnread(id);
    setContacts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, is_read: false } : c))
    );
    if (selectedContact?.id === id) {
      setSelectedContact((prev) => prev ? { ...prev, is_read: false } : null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("このお問い合わせを削除しますか？")) return;
    await deleteContact(id);
    setContacts((prev) => prev.filter((c) => c.id !== id));
    setTotal((prev) => prev - 1);
    if (selectedContact?.id === id) {
      setSelectedContact(null);
    }
  };

  const handleSelectContact = async (contact: Contact) => {
    setSelectedContact(contact);
    if (!contact.is_read) {
      await handleMarkAsRead(contact.id);
    }
  };

  const filteredContacts = contacts.filter((c) => {
    if (filter === "unread") return !c.is_read;
    if (filter === "read") return c.is_read;
    return true;
  });

  const unreadCount = contacts.filter((c) => !c.is_read).length;

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Inbox className="text-slate-700" size={24} />
            <h1 className="text-xl font-bold text-slate-900">管理画面</h1>
            {unreadCount > 0 && (
              <Badge variant="destructive">{unreadCount} 件未読</Badge>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft size={16} className="mr-1" />
                フォームへ
              </Button>
            </Link>
            <Button variant="outline" size="sm" onClick={fetchContacts}>
              <RefreshCw size={16} className="mr-1" />
              更新
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-2xl font-bold text-slate-900">{total}</p>
            <p className="text-sm text-slate-500">全件数</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{unreadCount}</p>
            <p className="text-sm text-slate-500">未読</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <p className="text-2xl font-bold text-green-600">{total - unreadCount}</p>
            <p className="text-sm text-slate-500">既読</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4">
          {(["all", "unread", "read"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f)}
            >
              {f === "all" ? "すべて" : f === "unread" ? "未読" : "既読"}
            </Button>
          ))}
        </div>

        <div className="flex gap-6">
          {/* Contact list */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-300 border-t-slate-600 mx-auto mb-3" />
                <p className="text-slate-500">読み込み中...</p>
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                <Inbox className="mx-auto text-slate-300 mb-3" size={48} />
                <p className="text-slate-500">お問い合わせはありません</p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className={`bg-white rounded-xl border cursor-pointer transition-all hover:shadow-md ${
                      selectedContact?.id === contact.id
                        ? "border-slate-400 shadow-md"
                        : "border-slate-200"
                    } ${!contact.is_read ? "border-l-4 border-l-blue-500" : ""}`}
                    onClick={() => handleSelectContact(contact)}
                  >
                    <div className="p-4">
                      <div className="flex items-start justify-between mb-1">
                        <div className="flex items-center gap-2 min-w-0">
                          {contact.is_read ? (
                            <MailOpen className="text-slate-400 shrink-0" size={16} />
                          ) : (
                            <Mail className="text-blue-500 shrink-0" size={16} />
                          )}
                          <span className={`font-medium truncate ${!contact.is_read ? "text-slate-900" : "text-slate-600"}`}>
                            {contact.name}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0 ml-2">
                          {formatDate(contact.created_at)}
                        </span>
                      </div>
                      <p className={`text-sm truncate ml-6 ${!contact.is_read ? "font-medium text-slate-800" : "text-slate-500"}`}>
                        {contact.subject}
                      </p>
                      <p className="text-xs text-slate-400 truncate ml-6 mt-1">
                        {contact.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Detail panel */}
          {selectedContact && (
            <div className="w-96 shrink-0">
              <div className="bg-white rounded-xl border border-slate-200 sticky top-20">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-900">詳細</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedContact(null)}
                  >
                    <X size={16} />
                  </Button>
                </div>
                <div className="p-4 space-y-4">
                  <div>
                    <p className="text-xs text-slate-400 mb-1">お名前</p>
                    <p className="text-sm font-medium text-slate-900">{selectedContact.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">メールアドレス</p>
                    <p className="text-sm text-slate-700">{selectedContact.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">件名</p>
                    <p className="text-sm font-medium text-slate-900">{selectedContact.subject}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">メッセージ</p>
                    <p className="text-sm text-slate-700 whitespace-pre-wrap">{selectedContact.message}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">受信日時</p>
                    <p className="text-sm text-slate-700">{formatDate(selectedContact.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 mb-1">ステータス</p>
                    <Badge variant={selectedContact.is_read ? "success" : "warning"}>
                      {selectedContact.is_read ? "既読" : "未読"}
                    </Badge>
                  </div>
                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    {selectedContact.is_read ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleMarkAsUnread(selectedContact.id)}
                      >
                        <Mail size={14} className="mr-1" />
                        未読にする
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleMarkAsRead(selectedContact.id)}
                      >
                        <Eye size={14} className="mr-1" />
                        既読にする
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(selectedContact.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

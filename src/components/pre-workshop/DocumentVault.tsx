"use client";

import { WorkshopDocument } from "@/types";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Plus,
  User,
  X,
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

interface DocumentVaultProps {
  documents: WorkshopDocument[];
  onAddDocument: (doc: Omit<WorkshopDocument, "id" | "updatedAt">) => void;
  previewDoc: WorkshopDocument | null;
  onSetPreviewDoc: (doc: WorkshopDocument | null) => void;
}

export function DocumentVault({
  documents,
  onAddDocument,
  previewDoc,
  onSetPreviewDoc,
}: DocumentVaultProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>("Tất cả");
  const [showAddForm, setShowAddForm] = useState(false);
  const [justAddedTitle, setJustAddedTitle] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("React");
  const [speaker, setSpeaker] = useState("Mentor_A");
  const [fileType, setFileType] = useState<WorkshopDocument["fileType"]>("Guide");
  const [driveUrl, setDriveUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  const topics = useMemo(() => {
    const unique = Array.from(new Set(documents.map((d) => d.topic)));
    return ["Tất cả", ...unique];
  }, [documents]);

  const filteredDocs = useMemo(() => {
    if (selectedTopic === "Tất cả") return documents;
    return documents.filter((d) => d.topic === selectedTopic);
  }, [documents, selectedTopic]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const cleanUrl = driveUrl.trim()
      ? driveUrl.trim()
      : `https://drive.google.com/file/d/itsc-${Date.now()}/view`;

    onAddDocument({
      title: title.trim(),
      topic: topic.trim() || "Tổng hợp",
      speaker: speaker.trim() || "Mentor_A",
      fileType,
      driveUrl: cleanUrl,
      summary: summary.trim(),
      content: content.trim() || summary.trim(),
    });

    setJustAddedTitle(title.trim());
    setTitle("");
    setDriveUrl("");
    setSummary("");
    setContent("");
    setShowAddForm(false);
    setSelectedTopic("Tất cả");

    setTimeout(() => setJustAddedTitle(null), 4000);
  };

  return (
    <section className="apple-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <FolderOpen className="h-4 w-4 text-[#0071E3]" />
            <h2 className="text-lg font-semibold tracking-tight text-[#1D1D1F]">
              Kho tài liệu nội bộ ({documents.length})
            </h2>
          </div>
          <p className="mt-1 text-sm text-[#6E6E73]">
            Mọi tài liệu thêm mới tại đây sẽ lập tức trở thành nguồn dữ liệu cho Trợ lý AI ở cả Tab 1 và Tab 2.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className={showAddForm ? "apple-btn-secondary" : "apple-btn-primary"}
        >
          {showAddForm ? (
            <>
              <X className="h-4 w-4" />
              <span>Đóng biểu mẫu</span>
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              <span>Thêm tài liệu mới</span>
            </>
          )}
        </button>
      </div>

      {justAddedTitle && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>
            Đã thêm &ldquo;{justAddedTitle}&rdquo; vào kho và đồng bộ ngay cho AI RAG mini! Hãy thử hỏi AI ở ô phía trên.
          </span>
        </div>
      )}

      {/* Add Document Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 rounded-2xl border border-black/[0.08] bg-[#F5F5F7]/70 p-5"
        >
          <h3 className="text-sm font-semibold text-[#1D1D1F]">
            Thêm tài liệu mới vào kho ITSC
          </h3>
          <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Tên tài liệu *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Cẩm nang tối ưu SEO & OpenGraph trong Next.js"
                className="apple-input bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Chủ đề (Tag)
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="VD: React, Git, Deploy, Next.js..."
                className="apple-input bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Diễn giả / Người biên soạn
              </label>
              <input
                type="text"
                value={speaker}
                onChange={(e) => setSpeaker(e.target.value)}
                placeholder="VD: Mentor_A, Mentor_B..."
                className="apple-input bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Định dạng tài liệu
              </label>
              <select
                value={fileType}
                onChange={(e) =>
                  setFileType(e.target.value as WorkshopDocument["fileType"])
                }
                className="apple-input bg-white"
              >
                <option value="Guide">Guide</option>
                <option value="Slides">Slides</option>
                <option value="PDF">PDF</option>
                <option value="Doc">Doc</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Link Google Drive (tùy chọn)
              </label>
              <input
                type="url"
                value={driveUrl}
                onChange={(e) => setDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/..."
                className="apple-input bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Nội dung tóm tắt * (đưa trực tiếp vào bộ nhớ AI RAG)
              </label>
              <textarea
                required
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Mô tả ngắn gọn tài liệu hướng dẫn điều gì..."
                className="apple-input bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium text-[#6E6E73]">
                Nội dung chi tiết / Ghi chú kỹ thuật (tùy chọn)
              </label>
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Các lệnh, bước thực hành, mẹo fix lỗi cụ thể để AI trích dẫn chuẩn xác hơn..."
                className="apple-input bg-white"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="apple-btn-secondary text-xs"
            >
              Hủy
            </button>
            <button type="submit" className="apple-btn-primary text-xs">
              <Plus className="h-3.5 w-3.5" />
              <span>Lưu & Đồng bộ AI</span>
            </button>
          </div>
        </form>
      )}

      {/* Topic Filter Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {topics.map((t) => {
          const active = selectedTopic === t;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTopic(t)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-all duration-150 ${
                active
                  ? "bg-[#1D1D1F] text-white shadow-sm"
                  : "bg-[#F5F5F7] text-[#6E6E73] hover:bg-black/[0.07] hover:text-[#1D1D1F]"
              }`}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Document Grid */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredDocs.map((doc) => (
          <article
            key={doc.id}
            className="flex flex-col justify-between rounded-2xl border border-black/[0.06] bg-white p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-black/[0.12] hover:shadow-appleHover"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0071E3]">
                  {doc.topic}
                </span>
                <span className="rounded-md bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-medium text-[#6E6E73]">
                  {doc.fileType}
                </span>
              </div>

              <h3 className="mt-3 text-[15px] font-semibold leading-snug text-[#1D1D1F]">
                {doc.title}
              </h3>
              <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#6E6E73]">
                {doc.summary}
              </p>
            </div>

            <div className="mt-4 border-t border-black/[0.05] pt-3">
              <div className="flex items-center justify-between text-[11px] text-[#6E6E73]">
                <span className="inline-flex items-center gap-1 font-medium text-[#1D1D1F]">
                  <User className="h-3 w-3 text-[#86868B]" />
                  {doc.speaker}
                </span>
                <span>Cập nhật {doc.updatedAt}</span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSetPreviewDoc(doc)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition-colors hover:bg-black/[0.08]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Xem nhanh</span>
                </button>
                <a
                  href={doc.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0071E3] hover:underline"
                >
                  <span>Google Drive</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Quick Preview Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
          onClick={() => onSetPreviewDoc(null)}
        >
          <div
            className="w-full max-w-xl rounded-3xl border border-black/[0.08] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0071E3]">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#0071E3]">
                    {previewDoc.topic} · {previewDoc.fileType}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-[#1D1D1F]">
                    {previewDoc.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSetPreviewDoc(null)}
                className="rounded-full p-1.5 text-[#6E6E73] hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#6E6E73]">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                Diễn giả: <strong className="text-[#1D1D1F]">{previewDoc.speaker}</strong>
              </span>
              <span>·</span>
              <span>Cập nhật: {previewDoc.updatedAt}</span>
            </div>

            <div className="mt-4 rounded-2xl bg-[#F5F5F7] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
                Tóm tắt nhanh
              </p>
              <p className="mt-1 text-sm text-[#1D1D1F]">{previewDoc.summary}</p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6E6E73]">
                Nội dung chi tiết trong nguồn RAG
              </p>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#1D1D1F]">
                {previewDoc.content}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-black/[0.06] pt-4">
              <a
                href={previewDoc.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="apple-btn-primary text-xs"
              >
                <span>Mở file gốc trên Google Drive</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => onSetPreviewDoc(null)}
                className="apple-btn-secondary text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

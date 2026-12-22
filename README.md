# ITSC Hub — Trợ lý Workshop (Trước – Trong – Sau)

Ứng dụng web MVP cho CLB **ITSC** nhằm giải quyết trọn vẹn 3 bài toán thực tế khi tổ chức Workshop:
1. **Trước Workshop:** Tài liệu, slide, kế hoạch nằm rải rác → gom về **Kho tài liệu nội bộ** tích hợp **AI RAG mini** tra cứu kèm trích dẫn nguồn Google Drive và **Checklist phân công theo Role**.
2. **Trong Workshop:** Câu hỏi thực hành bị trôi tin nhắn → **HelpQueue thông minh** 2 tầng (*Hỏi AI bám sát kho tài liệu CLB trước* → *Chuyển thẳng thành Ticket cho Host/Mentor* xử lý theo 3 trạng thái `Đang chờ` → `Đang hỗ trợ` → `Đã xong`), kèm **Điểm danh nhanh & Feedback**.
3. **Sau Workshop:** Tổng hợp recap truyền thông thủ công tốn thời gian → **Recap 1-Click** tự động gom dữ liệu từ Tab 1 & Tab 2 tạo bài đăng Fanpage hoàn chỉnh theo giọng văn (`Thân thiện`, `Chuyên nghiệp`, `Gen Z`), cho phép sửa trực tiếp và Copy nhanh.

---

## 1. Cách chạy dự án

### Yêu cầu môi trường
- Node.js `>= 18.18` (khuyến nghị Node 20+)
- `npm`

### Cài đặt & khởi chạy
```bash
npm install
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

Để kiểm tra build production (TypeScript + Next.js):
```bash
npm run build
npm run start
```

---

## 2. Cách cấu hình `GEMINI_API_KEY`

1. Lấy API Key từ Google AI Studio: [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Tạo file `.env.local` ở thư mục gốc dự án (tham khảo `.env.example`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

3. Khởi động lại server (`npm run dev`).

> **Chế độ Demo Fallback an toàn:** Nếu bạn chưa gắn `GEMINI_API_KEY` (hoặc gặp lỗi mạng / giới hạn rate limit), route `/api/ai` sẽ tự động chuyển sang **Chế độ Demo Fallback** và vẫn trích xuất trực tiếp từ dữ liệu thật (kho tài liệu, ticket, feedback) trong phiên demo mà không làm crash ứng dụng.

---

## 3. Sơ đồ luồng dữ liệu 3 giai đoạn

```mermaid
flowchart LR
    A["Giai đoạn 1: Trước Workshop\nKho tài liệu (8+ file) & Checklist"] -->|Đồng bộ nguồn RAG mini| B["Giai đoạn 2: Trong Workshop\nHelpQueue (AI -> Mentor) + Check-in + Feedback"]
    A -->|Danh sách tài liệu & chủ đề| C["Giai đoạn 3: Sau Workshop\nRecap 1-Click cho Ban Truyền thông"]
    B -->|Top lỗi thực hành & Feedback sao| C
    A <-->|POST /api/ai| AI["Gemini API + Safe Fallback"]
    B <-->|POST /api/ai| AI
    C <-->|POST /api/ai| AI
```

---

## 4. Cấu trúc mã nguồn

```text
src/
├── app/
│   ├── api/ai/route.ts          # Backend API gọi Gemini (@google/genai) + RAG mini + Fallback
│   ├── globals.css              # Design tokens phong cách Apple Light Mode (#F5F5F7, #0071E3)
│   ├── layout.tsx               # Root layout & font Inter / SF Pro fallback
│   └── page.tsx                 # State trung tâm + đồng bộ localStorage + 4 Tab quy trình
├── components/
│   ├── layout/                  # Header (kính mờ), RoleSwitcher, PhaseNavigation
│   ├── overview/                # Tab 0: Tổng quan luồng & thống kê live
│   ├── pre-workshop/            # Tab 1: AiDocSearch (Spotlight), DocumentVault, ChecklistBoard
│   ├── live-workshop/           # Tab 2: CheckInFeedbackBar, HelpQueueSection (AI + Kanban)
│   └── post-workshop/           # Tab 3: RecapGenerator (1-Click + Editor + Copy)
├── data/
│   └── mockData.ts              # 8 tài liệu mẫu, 9 ticket, check-in, feedback, checklist
├── services/
│   ├── aiService.ts             # Thuật toán RAG mini, gọi /api/ai & logic Demo Fallback
│   └── storageService.ts        # Tầng Repository (localStorage, sẵn sàng thay bằng Supabase/Firebase)
└── types/
    └── index.ts                 # Toàn bộ TypeScript interfaces
```

---

## 5. Kịch bản Demo nhanh cho giám khảo
1. **Chuyển vai trò linh hoạt** ở góc trên phải: `Newbie` · `Host / Mentor` · `Truyền thông`.
2. **Tab 1 (`Trước Workshop`):** Hỏi AI *"Tài liệu nào hướng dẫn deploy Vercel?"* → xem trích dẫn nguồn Drive; thử **Thêm tài liệu mới** rồi hỏi lại ngay.
3. **Tab 2 (`Trong Workshop`):** Điểm danh nhanh → hỏi AI lỗi code → bấm **"Chưa giải quyết được? Chuyển cho Mentor"** → chuyển Role sang `Host / Mentor` để đổi trạng thái ticket & lưu ghi chú sửa lỗi → gửi Feedback cuối buổi.
4. **Tab 3 (`Sau Workshop`):** Chọn giọng văn (`Thân thiện` / `Chuyên nghiệp` / `Gen Z`) → bấm **`✨ Tạo bản nháp Recap (1-Click)`** → chỉnh sửa trực tiếp và bấm **Copy nhanh**.
5. Bấm **"Reset dữ liệu mẫu"** trên Header bất cứ lúc nào để khôi phục trạng thái demo ban đầu.

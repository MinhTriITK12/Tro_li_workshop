import { RoleMeta, WorkshopState } from "@/types";

export const ROLE_META: Record<RoleMeta["id"], RoleMeta> = {
  newbie: {
    id: "newbie",
    label: "Newbie",
    shortLabel: "Newbie",
    subtitle: "Học viên tham gia",
    badgeColor: "bg-blue-50 text-[#0071E3] border-blue-200/70",
  },
  mentor: {
    id: "mentor",
    label: "Host / Mentor",
    shortLabel: "Host / Mentor",
    subtitle: "Ban chuyên môn",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  },
  media: {
    id: "media",
    label: "Truyền thông",
    shortLabel: "Truyền thông",
    subtitle: "Ban truyền thông",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200/70",
  },
};

export const INITIAL_WORKSHOP_STATE: WorkshopState = {
  workshopName: "ITSC Web Bootcamp #02 — Từ React Hooks đến Deploy Vercel",
  workshopDate: "Thứ Bảy, 26/12/2026 · 08:30 – 11:30",
  workshopLocation: "Hội trường B2-304 · CLB ITSC",
  documents: [
    {
      id: "doc-git-basics",
      title: "Git & GitHub Cơ Bản Cho Newbie ITSC",
      topic: "Git",
      speaker: "Mentor_A",
      driveUrl: "https://drive.google.com/file/d/itsc-git-basics-2026/view",
      fileType: "Guide",
      updatedAt: "20/12/2026",
      summary:
        "Hướng dẫn khởi tạo repo, quy trình commit chuẩn, tạo branch, pull request và xử lý merge conflict cơ bản.",
      content:
        "Tài liệu thực hành Git dành cho thành viên mới CLB ITSC do Mentor_A biên soạn. Bao gồm 5 lệnh cốt lõi: git init, git status, git add ., git commit -m 'feat: ...', git push origin main. Khi gặp lỗi 'Updates were rejected because the remote contains work', hãy chạy git pull --rebase origin main trước khi push lại. Nếu gặp merge conflict, mở file trong VS Code, chọn Accept Current / Incoming Change, sau đó git add và git commit để hoàn tất.",
    },
    {
      id: "doc-html-css",
      title: "HTML5 & CSS Modern Layout (Flexbox & Grid)",
      topic: "HTML/CSS",
      speaker: "Mentor_B",
      driveUrl: "https://drive.google.com/file/d/itsc-html-css-layout/view",
      fileType: "Slides",
      updatedAt: "21/12/2026",
      summary:
        "Tổng hợp kỹ thuật căn giữa phần tử, dựng layout responsive với Flexbox, CSS Grid và Tailwind CSS.",
      content:
        "Slide buổi Workshop #01 của Mentor_B về HTML5 Semantic và CSS Layout hiện đại. Cách căn giữa nhanh với Flexbox: display: flex; justify-content: center; align-items: center. Với layout thẻ (card grid) responsive, dùng grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)) hoặc Tailwind grid-cols-1 md:grid-cols-3 gap-6. Lưu ý luôn đặt box-sizing: border-box và kiểm tra overflow-x trên màn hình mobile 375px.",
    },
    {
      id: "doc-react-hooks",
      title: "React Hooks Thực Chiến: useState, useEffect & Custom Hook",
      topic: "React",
      speaker: "Mentor_A",
      driveUrl: "https://drive.google.com/file/d/itsc-react-hooks-guide/view",
      fileType: "Slides",
      updatedAt: "23/12/2026",
      summary:
        "Giải thích cơ chế re-render, cách dùng useState đúng chuẩn bất biến, tránh vòng lặp vô hạn trong useEffect.",
      content:
        "Diễn giả buổi React Hooks là Mentor_A. Trọng tâm gồm: 1) Không mutate trực tiếp array/object trong useState, hãy dùng spread operator [...items, newItem]. 2) Luôn khai báo dependency array cho useEffect; nếu bỏ trống mảng [] thì chạy 1 lần khi mount, nếu thiếu dependency hoặc setState không điều kiện sẽ gây infinite loop. 3) Cleanup function trong useEffect để clearInterval / removeEventListener tránh rò rỉ bộ nhớ.",
    },
    {
      id: "doc-deploy-vercel",
      title: "Hướng Dẫn Deploy Next.js & React Lên Vercel Trong 5 Phút",
      topic: "Deploy",
      speaker: "Mentor_C",
      driveUrl: "https://drive.google.com/file/d/itsc-deploy-vercel-5min/view",
      fileType: "Guide",
      updatedAt: "24/12/2026",
      summary:
        "Các bước kết nối GitHub với Vercel, cấu hình Environment Variables và khắc phục lỗi build thường gặp.",
      content:
        "Tài liệu hướng dẫn deploy Vercel do Mentor_C phụ trách. Bước 1: Push source code lên GitHub repository. Bước 2: Đăng nhập vercel.com bằng GitHub, chọn Add New Project → Import repo. Bước 3: Thêm biến môi trường (như GEMINI_API_KEY) trong mục Settings → Environment Variables. Bước 4: Chạy thử npm run build ở máy local để đảm bảo không lỗi TypeScript/ESLint trước khi bấm Deploy. Nếu bị lỗi 'Module not found' trên Vercel nhưng local vẫn chạy, hãy kiểm tra chữ hoa/thường tên file (Linux phân biệt case-sensitive).",
    },
    {
      id: "doc-event-plan-01",
      title: "Kế Hoạch Tổ Chức Sự Kiện Workshop #01 & #02",
      topic: "Kế hoạch",
      speaker: "Host_Minh",
      driveUrl: "https://drive.google.com/file/d/itsc-workshop-plan-01/view",
      fileType: "Doc",
      updatedAt: "19/12/2026",
      summary:
        "Timeline chi tiết chương trình, phân công nhân sự Host/Mentor/Truyền thông/Hậu cần và kịch bản điều phối.",
      content:
        "Kế hoạch tổng thể chuỗi Workshop Web Bootcamp CLB ITSC do Host_Minh lập. Timeline buổi học: 08:30–08:50 Check-in & test Wi-Fi; 08:50–09:45 Phần 1 Lý thuyết & Live coding; 09:45–10:00 Tea-break; 10:00–11:10 Thực hành theo nhóm có Mentor hỗ trợ qua HelpQueue; 11:10–11:30 Tổng kết, chụp ảnh tập thể và điền form feedback. Ban Truyền thông xuất bài Recap trong vòng 24 giờ sau buổi học.",
    },
    {
      id: "doc-slide-ws02",
      title: "Slide Workshop #02 — Xây Dựng Web App Chuẩn Portfolio",
      topic: "Workshop #02",
      speaker: "Mentor_B",
      driveUrl: "https://drive.google.com/file/d/itsc-slide-workshop-02/view",
      fileType: "Slides",
      updatedAt: "25/12/2026",
      summary:
        "Slide trình chiếu chính thức Workshop #02 gồm đề bài mini-project, checklist chấm điểm và link repo starter.",
      content:
        "Slide chính thức buổi Workshop #02 do Mentor_B và Mentor_A đồng trình bày. Repo mẫu sử dụng Next.js App Router + Tailwind CSS. Bài tập thực hành yêu cầu Newbie hoàn thành 3 phần: tạo component thẻ sản phẩm, lọc dữ liệu bằng useState, và deploy bản live lên Vercel. Nộp link demo trước 22:00 Chủ Nhật để nhận review 1-1 từ Ban chuyên môn.",
    },
    {
      id: "doc-api-env-checklist",
      title: "Cẩm Nang Gọi API & Bảo Mật Biến Môi Trường (.env.local)",
      topic: "API & Security",
      speaker: "Mentor_C",
      driveUrl: "https://drive.google.com/file/d/itsc-api-env-security/view",
      fileType: "PDF",
      updatedAt: "24/12/2026",
      summary:
        "Cách tạo Route Handler /api trong Next.js, không đẩy file .env.local lên GitHub và xử lý lỗi fetch an toàn.",
      content:
        "Hướng dẫn bởi Mentor_C về cách gọi API phía server trong Next.js App Router. Không bao giờ đặt API key bí mật với tiền tố NEXT_PUBLIC_ hoặc commit file .env.local lên Git. Hãy tạo route src/app/api/*/route.ts đọc process.env.GEMINI_API_KEY phía server, luôn bọc try/catch và trả về JSON có fallback message rõ ràng khi API key trống hoặc gặp rate limit 429.",
    },
    {
      id: "doc-media-guideline",
      title: "Brand Guideline & Mẫu Recap Truyền Thông CLB ITSC",
      topic: "Truyền thông",
      speaker: "Media_Linh",
      driveUrl: "https://drive.google.com/file/d/itsc-media-guideline/view",
      fileType: "Doc",
      updatedAt: "22/12/2026",
      summary:
        "Bộ nhận diện màu sắc, cấu trúc bài đăng Fanpage sau sự kiện và danh sách hashtag chính thức của CLB ITSC.",
      content:
        "Tài liệu Ban Truyền thông do Media_Linh biên soạn. Cấu trúc bài Recap Fanpage gồm 4 phần: 1) Headline ngắn gọn, giàu năng lượng; 2) 3–4 gạch đầu dòng kiến thức nổi bật buổi học; 3) Lời cảm ơn diễn giả & trích dẫn cảm nhận từ học viên; 4) Kêu gọi hành động đăng ký buổi tiếp theo kèm bộ hashtag chuẩn #ITSC #ITSCWorkshop #WebBootcamp #TechCommunity.",
    },
  ],
  checklist: [
    {
      id: "chk-1",
      title: "Chốt slide bài giảng React Hooks & link repo starter",
      role: "Mentor",
      assignee: "Mentor_A",
      dueLabel: "Trước 2 ngày",
      completed: true,
    },
    {
      id: "chk-2",
      title: "Kiểm tra tài khoản Vercel mẫu & kịch bản live deploy",
      role: "Mentor",
      assignee: "Mentor_C",
      dueLabel: "Trước 1 ngày",
      completed: true,
    },
    {
      id: "chk-3",
      title: "Chuẩn bị kịch bản MC, timeline và danh sách điểm danh",
      role: "Host",
      assignee: "Host_Minh",
      dueLabel: "Trước 1 ngày",
      completed: true,
    },
    {
      id: "chk-4",
      title: "Test máy chiếu, micro, ổ cắm điện và Wi-Fi hội trường B2-304",
      role: "Hậu cần",
      assignee: "Hậu cần_Khánh",
      dueLabel: "08:00 ngày diễn ra",
      completed: true,
    },
    {
      id: "chk-5",
      title: "Thiết kế khung ảnh check-in & chuẩn bị máy ảnh chụp tư liệu",
      role: "Truyền thông",
      assignee: "Media_Linh",
      dueLabel: "Trước 1 ngày",
      completed: false,
    },
    {
      id: "chk-6",
      title: "Đăng bài nhắc lịch & gửi link kho tài liệu lên group Newbie",
      role: "Truyền thông",
      assignee: "Media_Trang",
      dueLabel: "Tối thứ Sáu",
      completed: true,
    },
    {
      id: "chk-7",
      title: "Chuẩn bị nước uống, tea-break và sticker quà tặng Q&A",
      role: "Hậu cần",
      assignee: "Hậu cần_Duy",
      dueLabel: "08:15 ngày diễn ra",
      completed: false,
    },
    {
      id: "chk-8",
      title: "Mở sẵn kênh HelpQueue và phân công khu vực hỗ trợ bàn thực hành",
      role: "Host",
      assignee: "Host_Minh",
      dueLabel: "08:25 ngày diễn ra",
      completed: false,
    },
  ],
  tickets: [
    {
      id: "tkt-101",
      title: "Lỗi vòng lặp vô hạn (infinite loop) trong useEffect khi gọi setState",
      description:
        "Em gọi setItems(data) bên trong useEffect nhưng quên truyền mảng dependency [] nên trình duyệt bị đơ và console log chạy liên tục.",
      topic: "React",
      authorName: "Newbie_04",
      status: "resolved",
      mentorName: "Mentor_A",
      resolutionNote:
        "Đã thêm dependency array [] cho useEffect để chỉ fetch 1 lần khi mount, đồng thời hướng dẫn tách hàm xử lý sự kiện riêng.",
      fromAiEscalation: false,
      createdAt: "09:52",
    },
    {
      id: "tkt-102",
      title: "Deploy lên Vercel báo lỗi 'Module not found: Can't resolve @/components/Card'",
      description:
        "Ở máy Windows em chạy npm run dev bình thường nhưng đẩy lên Vercel build lại báo không tìm thấy file Card.tsx.",
      topic: "Deploy",
      authorName: "Newbie_12",
      status: "resolved",
      mentorName: "Mentor_C",
      resolutionNote:
        "Tên file thực tế là card.tsx (chữ thường) nhưng import là Card. Đã đổi lại khớp chữ hoa/thường và push lại Git → Vercel build xanh.",
      fromAiEscalation: true,
      createdAt: "10:14",
    },
    {
      id: "tkt-103",
      title: "Git push bị từ chối: Updates were rejected because the remote contains work",
      description:
        "Em tạo README trên GitHub rồi mới code ở máy local, giờ chạy git push origin main bị báo lỗi rejected.",
      topic: "Git",
      authorName: "Newbie_08",
      status: "resolved",
      mentorName: "Mentor_A",
      resolutionNote:
        "Hướng dẫn chạy git pull --rebase origin main rồi git push origin main. Đã đẩy code thành công.",
      fromAiEscalation: false,
      createdAt: "10:21",
    },
    {
      id: "tkt-104",
      title: "Không hiện CSS Tailwind sau khi thêm class mới trong component",
      description:
        "Em viết class bg-[#0071E3] và rounded-2xl nhưng giao diện vẫn không đổi màu dù đã lưu file.",
      topic: "HTML/CSS",
      authorName: "Newbie_19",
      status: "in_progress",
      mentorName: "Mentor_B",
      resolutionNote:
        "Đang kiểm tra đường dẫn content trong tailwind.config.ts và thư mục src/.",
      fromAiEscalation: false,
      createdAt: "10:36",
    },
    {
      id: "tkt-105",
      title: "Thêm GEMINI_API_KEY ở local chạy được nhưng lên Vercel bị undefined",
      description:
        "Em đã có file .env.local ở máy nhưng sau khi deploy lên Vercel thì route /api/ai trả về chế độ fallback.",
      topic: "Deploy",
      authorName: "Newbie_05",
      status: "in_progress",
      mentorName: "Mentor_C",
      resolutionNote:
        "Đang hướng dẫn thêm biến GEMINI_API_KEY vào Vercel Project Settings → Environment Variables và Redeploy.",
      fromAiEscalation: true,
      createdAt: "10:42",
    },
    {
      id: "tkt-106",
      title: "Bị lỗi hydration mismatch khi render ngày giờ bằng new Date()",
      description:
        "Next.js hiện cảnh báo đỏ Hydration failed ở component header khi em hiển thị thời gian hiện tại.",
      topic: "React",
      authorName: "Newbie_15",
      status: "waiting",
      fromAiEscalation: true,
      createdAt: "10:48",
    },
    {
      id: "tkt-107",
      title: "Layout Flexbox bị tràn ngang (horizontal scroll) trên màn hình điện thoại",
      description:
        "Trên laptop hiển thị đẹp nhưng thu nhỏ màn hình 375px thì thanh tab bị tràn ra ngoài khung.",
      topic: "HTML/CSS",
      authorName: "Newbie_21",
      status: "waiting",
      fromAiEscalation: false,
      createdAt: "10:53",
    },
    {
      id: "tkt-108",
      title: "Xử lý merge conflict trong file package.json khi pull nhánh main",
      description:
        "File hiện các ký tự <<<<<<< HEAD và ======= sau khi em pull code từ nhóm trưởng, không chạy được npm run dev.",
      topic: "Git",
      authorName: "Newbie_03",
      status: "waiting",
      fromAiEscalation: false,
      createdAt: "10:57",
    },
    {
      id: "tkt-109",
      title: "Cập nhật mảng object bằng useState nhưng UI không tự render lại",
      description:
        "Em dùng tasks.push(newTask) rồi gọi setTasks(tasks) nhưng danh sách trên màn hình vẫn đứng im.",
      topic: "React",
      authorName: "Newbie_11",
      status: "resolved",
      mentorName: "Mentor_B",
      resolutionNote:
        "Giải thích tính bất biến (immutability): đổi sang setTasks(prev => [...prev, newTask]). UI cập nhật ngay lập tức.",
      fromAiEscalation: true,
      createdAt: "10:05",
    },
  ],
  checkIns: [
    {
      id: "ci-1",
      studentCode: "Newbie_03",
      note: "Đã cài sẵn Node 20 và VS Code",
      checkedInAt: "08:32",
    },
    {
      id: "ci-2",
      studentCode: "Newbie_04",
      note: "Quan tâm phần React Hooks",
      checkedInAt: "08:35",
    },
    {
      id: "ci-3",
      studentCode: "Newbie_05",
      note: "Muốn deploy được portfolio trong hôm nay",
      checkedInAt: "08:37",
    },
    {
      id: "ci-4",
      studentCode: "Newbie_08",
      checkedInAt: "08:40",
    },
    {
      id: "ci-5",
      studentCode: "Newbie_11",
      checkedInAt: "08:41",
    },
    {
      id: "ci-6",
      studentCode: "Newbie_12",
      note: "Lần đầu dùng Next.js & Vercel",
      checkedInAt: "08:44",
    },
    {
      id: "ci-7",
      studentCode: "Newbie_15",
      checkedInAt: "08:46",
    },
    {
      id: "ci-8",
      studentCode: "Newbie_19",
      checkedInAt: "08:48",
    },
  ],
  feedbacks: [
    {
      id: "fb-1",
      authorName: "Newbie_05",
      rating: 5,
      comment:
        "Buổi workshop cực kỳ thực tế! Nhờ HelpQueue và trợ lý AI tra cứu tài liệu nên mình fix lỗi deploy Vercel trong 3 phút, không bị trôi tin nhắn như trước.",
      createdAt: "11:18",
    },
    {
      id: "fb-2",
      authorName: "Newbie_12",
      rating: 5,
      comment:
        "Mentor_A và Mentor_C hướng dẫn siêu tận tình. Phần React Hooks giải thích dễ hiểu, có link slide kèm theo xem lại ngay rất tiện.",
      createdAt: "11:20",
    },
    {
      id: "fb-3",
      authorName: "Newbie_04",
      rating: 4,
      comment:
        "Nội dung chất lượng, nhịp độ vừa phải. Mong buổi sau CLB có thêm 15 phút thực hành phần nối API thực tế để mọi người tự tay làm nhiều hơn.",
      createdAt: "11:22",
    },
    {
      id: "fb-4",
      authorName: "Newbie_19",
      rating: 5,
      comment:
        "Lần đầu đi workshop IT mà không bị ngợp. Kho tài liệu gom gọn một chỗ, hỏi gì AI cũng dẫn đúng slide của CLB.",
      createdAt: "11:25",
    },
  ],
  recapDraft: null,
};

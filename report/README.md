# Báo cáo SE347: UIT Connect

Mã nguồn LaTeX cho báo cáo đồ án môn **SE347 -- Công nghệ Web và ứng dụng** (Nhóm x), dựng từ mẫu báo cáo UIT (`memoir` 12pt, font Times `mathptmx`, mã hóa tiếng Việt T5, giãn dòng 1.5).

## Build

```bash
cd report
make            # = latexmk, xuất ra build/main.pdf
make watch      # tự build lại khi sửa file
make clean      # xóa file trung gian, giữ PDF
make distclean  # xóa toàn bộ build/
```

Cần TeX Live (hoặc TinyTeX) có `pdflatex`, `latexmk`, `bibtex` và các gói:

```bash
tlmgr install memoir vntex babel-vietnamese babel-english hyphen-vietnamese \
  biblatex csquotes anyfontsize placeins dblfloatfix lineno makecell \
  mathtools caption subfig titlesec fancyhdr pgf rsfs
```

`rsfs` là bắt buộc: `mathptmx` (font Times trong `project.cls`) nạp phông `rsfs10` khi văn bản có công thức toán học. Nếu một lần build bị ngắt giữa chừng, chạy `make distclean` rồi `make` để xóa `main.aux` hỏng.

Tài liệu tham khảo dùng `biblatex` với backend `bibtex` (không cần `biber`). Chuỗi tiếng Việt cho mục tài liệu tham khảo nằm trong `vietnamese.lbx`.

## Cấu trúc

```text
report/
├── main.tex                 # cấu hình chung, thông tin bìa, thứ tự chương
├── project.cls              # lớp tài liệu (lề, font, header)
├── references.bib           # tài liệu tham khảo
├── vietnamese.lbx           # chuỗi biblatex tiếng Việt
├── latexmkrc, Makefile      # cấu hình build -> build/
├── sections/
│   ├── front/               # trang bìa (cover.tex), lời cảm ơn, tóm tắt, từ viết tắt
│   └── chapters/            # các chương nội dung báo cáo
├── figures/
│   └── 00-cover/            # khung viền và logo UIT cho trang bìa
└── build/                   # đầu ra build (được gitignore)
```

## Quy ước viết

- Thêm chương mới vào `sections/chapters/` và nạp bằng `\input{sections/chapters/<ten-file>}` trong `main.tex`.
- Hình ảnh đặt theo chương trong `figures/<chuong>/`, chèn bằng `\includegraphics{<chuong>/<ten-hinh>.png}` (đường dẫn tính từ `figures/`).
- Trích dẫn: thêm mục vào `references.bib`, bỏ chú thích `\printbibliography` trong `main.tex` và dùng `\cite{key}`.
- Nhãn chuẩn: `chap:`, `sec:`, `fig:`, `tab:`.

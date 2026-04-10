import React, { useMemo, useState } from "react";
import "./App.css";

const initialProducts = [
  { id: "SP001", name: "Bàn học gỗ", category: "Nội thất", price: 1200000, stock: 15, status: "Đang bán" },
  { id: "SP002", name: "Ghế xoay văn phòng", category: "Nội thất", price: 950000, stock: 7, status: "Đang bán" },
  { id: "SP003", name: "Đèn bàn LED", category: "Đèn", price: 280000, stock: 30, status: "Đang bán" },
  { id: "SP004", name: "Kệ sách mini", category: "Nội thất", price: 540000, stock: 0, status: "Tạm ngưng" },
  { id: "SP005", name: "Quạt để bàn", category: "Điện gia dụng", price: 450000, stock: 12, status: "Đang bán" },
];

const emptyForm = {
  id: "",
  name: "",
  category: "Nội thất",
  price: "",
  stock: "",
  status: "Đang bán",
};

function formatCurrency(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value || 0);
}

function App() {
  const [products, setProducts] = useState(initialProducts);
  const [tab, setTab] = useState("crud");
  const [keyword, setKeyword] = useState("");
  const [filterCategory, setFilterCategory] = useState("Tất cả");
  const [filterStatus, setFilterStatus] = useState("Tất cả");
  const [sortBy, setSortBy] = useState("name");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [statMinValue, setStatMinValue] = useState("500000");

  const filteredProducts = useMemo(() => {
    let data = [...products];

    if (keyword.trim()) {
      const q = keyword.toLowerCase();
      data = data.filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (filterCategory !== "Tất cả") {
      data = data.filter((p) => p.category === filterCategory);
    }

    if (filterStatus !== "Tất cả") {
      data = data.filter((p) => p.status === filterStatus);
    }

    if (sortBy === "name") {
      data.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    } else if (sortBy === "priceDesc") {
      data.sort((a, b) => b.price - a.price);
    } else if (sortBy === "stockAsc") {
      data.sort((a, b) => a.stock - b.stock);
    }

    return data;
  }, [products, keyword, filterCategory, filterStatus, sortBy]);

  const stats = useMemo(() => {
    const grouped = {};
    const minValue = Number(statMinValue || 0);

    for (const p of products) {
      if (!grouped[p.category]) {
        grouped[p.category] = {
          category: p.category,
          count: 0,
          totalValue: 0,
        };
      }
      grouped[p.category].count += 1;
      grouped[p.category].totalValue += p.price * p.stock;
    }

    return Object.values(grouped)
      .filter((item) => item.totalValue >= minValue)
      .sort((a, b) => b.totalValue - a.totalValue);
  }, [products, statMinValue]);

  const totalInventoryValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(false);
  };

  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      stock: product.stock.toString(),
      status: product.status,
    });
    setEditing(true);
    setShowForm(true);
  };

  const validateForm = () => {
    if (!form.id.trim()) {
      alert("Mã sản phẩm không được để trống.");
      return false;
    }
    if (!/^SP\d{3}$/.test(form.id.trim())) {
      alert("Mã sản phẩm phải có dạng SP001, SP002...");
      return false;
    }
    if (!form.name.trim()) {
      alert("Tên sản phẩm không được để trống.");
      return false;
    }
    if (!form.price || Number(form.price) <= 0) {
      alert("Đơn giá phải lớn hơn 0.");
      return false;
    }
    if (form.stock === "" || Number(form.stock) < 0) {
      alert("Số lượng tồn phải lớn hơn hoặc bằng 0.");
      return false;
    }

    if (!editing) {
      const exists = products.some((p) => p.id === form.id.trim());
      if (exists) {
        alert("Mã sản phẩm đã tồn tại.");
        return false;
      }
    }

    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;

    const payload = {
      id: form.id.trim(),
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    if (editing) {
      setProducts(products.map((p) => (p.id === payload.id ? payload : p)));
      setMessage("Cập nhật thành công. Sau này nút này sẽ gọi stored procedure UPDATE.");
    } else {
      setProducts([...products, payload]);
      setMessage("Thêm thành công. Sau này nút này sẽ gọi stored procedure INSERT.");
    }

    setShowForm(false);
    resetForm();
  };

  const handleDelete = (id) => {
    const ok = window.confirm("Bạn có chắc muốn xóa sản phẩm này không?");
    if (!ok) return;

    setProducts(products.filter((p) => p.id !== id));
    setMessage("Xóa thành công. Sau này nút này sẽ gọi stored procedure DELETE.");
  };

  return (
    <div className="container">
      <h1>BTL2 Database Web Demo</h1>
      <p className="subtitle">
        Bản frontend mẫu cho phần 3. Hiện đang dùng dữ liệu giả lập, chưa kết nối database.
      </p>

      <div className="summary">
        <div className="card">
          <h3>Số sản phẩm</h3>
          <p>{products.length}</p>
        </div>
        <div className="card">
          <h3>Tổng giá trị tồn</h3>
          <p>{formatCurrency(totalInventoryValue)}</p>
        </div>
      </div>

      {message && <div className="message">{message}</div>}

      <div className="tabs">
        <button onClick={() => setTab("crud")} className={tab === "crud" ? "active" : ""}>
          Quản lý sản phẩm
        </button>
        <button onClick={() => setTab("list")} className={tab === "list" ? "active" : ""}>
          Danh sách
        </button>
        <button onClick={() => setTab("stats")} className={tab === "stats" ? "active" : ""}>
          Thống kê
        </button>
      </div>

      {tab === "crud" && (
        <div className="panel">
          <div className="panel-header">
            <h2>➕ Giao diện 3.1 - Thêm / Sửa / Xóa</h2>
            <button className="primary" onClick={openAddForm}>+ Thêm sản phẩm</button>
          </div>

          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên sản phẩm</th>
                <th>Loại</th>
                <th>Đơn giá</th>
                <th>Tồn kho</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{formatCurrency(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>{p.status}</td>
                  <td>
                    <button className="small" onClick={() => openEditForm(p)}>✏️</button>
                    <button className="small danger" onClick={() => handleDelete(p.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "list" && (
        <div className="panel">
          <h2>🔍 Giao diện 3.2 - Tìm kiếm, lọc, sắp xếp</h2>

          <div className="filters">
            <input
              type="text"
              placeholder="Tìm theo mã, tên, loại..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />

            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
              <option>Tất cả</option>
              <option>Nội thất</option>
              <option>Đèn</option>
              <option>Điện gia dụng</option>
            </select>

            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option>Tất cả</option>
              <option>Đang bán</option>
              <option>Tạm ngưng</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">Tên A-Z</option>
              <option value="priceDesc">Giá giảm dần</option>
              <option value="stockAsc">Tồn kho tăng dần</option>
            </select>
          </div>

          <table>
            <thead>
              <tr>
                <th>Mã</th>
                <th>Tên sản phẩm</th>
                <th>Loại</th>
                <th>Giá</th>
                <th>Tồn</th>
                <th>Trạng thái</th>
                <th>Chỉnh sửa</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{formatCurrency(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>{p.status}</td>
                    <td>
                      <button className="small" onClick={() => openEditForm(p)}>Sửa</button>
                      <button className="small danger" onClick={() => handleDelete(p.id)}>Xóa</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">Không có dữ liệu phù hợp.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "stats" && (
        <div className="panel">
          <h2>📊 Giao diện 3.3 - Thống kê</h2>

          <div className="filters">
            <input
              type="number"
              placeholder="Nhập ngưỡng HAVING"
              value={statMinValue}
              onChange={(e) => setStatMinValue(e.target.value)}
            />
          </div>

          <table>
            <thead>
              <tr>
                <th>Loại sản phẩm</th>
                <th>Số mặt hàng</th>
                <th>Tổng giá trị tồn</th>
              </tr>
            </thead>
            <tbody>
              {stats.length > 0 ? (
                stats.map((s) => (
                  <tr key={s.category}>
                    <td>{s.category}</td>
                    <td>{s.count}</td>
                    <td>{formatCurrency(s.totalValue)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3">Không có dữ liệu thỏa điều kiện.</td>
                </tr>
              )}
            </tbody>
          </table>

          <p className="note">
            Sau này phần này có thể nối vào stored procedure GROUP BY / HAVING hoặc function trong database.
          </p>
        </div>
      )}

      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{editing ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}</h2>

            <label>Mã sản phẩm</label>
            <input
              type="text"
              value={form.id}
              disabled={editing}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              placeholder="SP001"
            />

            <label>Tên sản phẩm</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Nhập tên sản phẩm"
            />

            <label>Loại sản phẩm</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option>Nội thất</option>
              <option>Đèn</option>
              <option>Điện gia dụng</option>
            </select>

            <label>Đơn giá</label>
            <input
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="Nhập đơn giá"
            />

            <label>Số lượng tồn</label>
            <input
              type="number"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="Nhập số lượng tồn"
            />

            <label>Trạng thái</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option>Đang bán</option>
              <option>Tạm ngưng</option>
            </select>

            <div className="modal-buttons">
              <button onClick={() => setShowForm(false)}>Hủy</button>
              <button className="primary" onClick={handleSave}>
                {editing ? "Lưu thay đổi" : "Thêm mới"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
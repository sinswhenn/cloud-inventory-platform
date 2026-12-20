import os
import sqlite3
from flask import Flask, jsonify, request
from flask_cors import CORS
import jwt
import datetime
from functools import wraps

# --- KONFIGURASI APLIKASI ---
DATABASE = 'inventaris.db'
JWT_SECRET = "SECRET_KEY_PROYEK_AKHIR" # Kunci rahasia untuk tanda tangan JWT

# ------------------- INICIALISASI FLASK & KONEKSI DB -------------------
app = Flask(__name__)
CORS(app) # Mengaktifkan CORS

def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row 
    return conn

def init_db():
    # Fungsi inisialisasi/seeding database
    conn = get_db_connection()
    with conn:
        conn.execute("DROP TABLE IF EXISTS produk;")
        conn.execute("""
            CREATE TABLE produk (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nama TEXT NOT NULL,
                stok INTEGER NOT NULL,
                harga REAL NOT NULL
            );
        """)
        # Seeding Data Awal
        conn.execute("INSERT INTO produk (nama, stok, harga) VALUES (?, ?, ?)",
                     ('Laptop Gaming RX', 5, 15000000.00))
        conn.execute("INSERT INTO produk (nama, stok, harga) VALUES (?, ?, ?)",
                     ('Mouse Wireless Logitech', 50, 250000.00))
        conn.commit()
    conn.close()

# ------------------- DEKORATOR KEAMANAN JWT -------------------
def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        current_user = None

        # 1. Ambil token dari header 'Authorization'
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            if auth_header.startswith('Bearer '):
                token = auth_header.split(' ')[1]

        if not token:
            return jsonify({'message': 'Akses Ditolak! Token JWT hilang.'}), 401

        try:
            # 2. Verifikasi Token
            data = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            current_user = data.get('user')
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token JWT Kedaluwarsa.'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Token JWT Tidak Valid.'}), 401
        except Exception as e:
            return jsonify({'message': f'Error verifikasi: {e}'}), 500

        # Lanjutkan eksekusi fungsi yang dihiasi
        return f(current_user, *args, **kwargs)
    return decorated

# ------------------- ENDPOINT PUBLIK DAN AMAN -------------------

@app.route('/health', methods=['GET'])
def health_check():
    try:
        conn = get_db_connection()
        conn.close()
        return jsonify({"status": "ok", "db_status": "sqlite3_file_ready"}), 200
    except Exception as e:
        return jsonify({"status": "error", "db_status": str(e)}), 500

@app.route('/login', methods=['POST'])
def login():
    # Menggenerate token yang berlaku 1 jam
    payload = {
        'user': 'yasin_admin',
        'role': 'admin',
        'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=1) 
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm='HS256')
    
    return jsonify({
        'message': 'Login Sukses',
        'token': token
    }), 200

# ENDPOINT CRUD ----------------------------------------------------------------

# GET (PUBLIK) - Melihat semua produk
@app.route('/api/v1/produk', methods=['GET'])
def get_produk():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute("SELECT * FROM produk")
        # Konversi Row objek ke list of dictionaries untuk JSON
        produk = [dict(row) for row in cursor.fetchall()]
        return jsonify(produk), 200
    except Exception as e:
        return jsonify({'message': f'Gagal mengambil data produk: {e}'}), 500
    finally:
        cursor.close()
        conn.close()

# POST (AMAN) - Tambah Produk
@app.route('/api/v1/produk', methods=['POST'])
@token_required 
def create_produk(current_user):
    data = request.json
    if not data or 'nama' not in data or 'stok' not in data or 'harga' not in data:
        return jsonify({'message': 'Data input tidak lengkap.'}), 400

    conn = get_db_connection()
    with conn:
        try:
            conn.execute(
                "INSERT INTO produk (nama, stok, harga) VALUES (?, ?, ?)",
                (data['nama'], data['stok'], data['harga'])
            )
            return jsonify({
                'message': 'Produk berhasil ditambahkan.', 
                'by_user': current_user
            }), 201
        except Exception as e:
            conn.rollback()
            return jsonify({'message': f'Gagal menambahkan produk: {e}'}), 500

# PUT (AMAN) - Update Produk
@app.route('/api/v1/produk/<int:produk_id>', methods=['PUT'])
@token_required 
def update_produk(current_user, produk_id):
    data = request.json
    
    conn = get_db_connection()
    with conn:
        try:
            cursor = conn.execute(
                "UPDATE produk SET nama = ?, stok = ?, harga = ? WHERE id = ?",
                (data['nama'], data['stok'], data['harga'], produk_id)
            )
            if cursor.rowcount == 0:
                return jsonify({'message': 'Produk tidak ditemukan.'}), 404
            
            return jsonify({
                'message': f'Produk ID {produk_id} berhasil diperbarui.',
                'by_user': current_user
            }), 200
        except Exception as e:
            conn.rollback()
            return jsonify({'message': f'Gagal memperbarui produk: {e}'}), 500

# DELETE (AMAN) - Hapus Produk
@app.route('/api/v1/produk/<int:produk_id>', methods=['DELETE'])
@token_required 
def delete_produk(current_user, produk_id):
    conn = get_db_connection()
    with conn:
        try:
            cursor = conn.execute("DELETE FROM produk WHERE id = ?", (produk_id,))
            if cursor.rowcount == 0:
                return jsonify({'message': 'Produk tidak ditemukan.'}), 404
            
            return jsonify({
                'message': f'Produk ID {produk_id} berhasil dihapus.',
                'by_user': current_user
            }), 200
        except Exception as e:
            conn.rollback()
            return jsonify({'message': f'Gagal menghapus produk: {e}'}), 500


# ------------------- DEKLARASI RUN -------------------
if __name__ == '__main__':
    # Inisialisasi DB hanya saat aplikasi pertama kali dijalankan
    init_db() 
    app.run(host='0.0.0.0', port=5000, debug=True)

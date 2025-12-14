# Gunakan base image python
FROM python:3.10-slim

# Instal dependencies yang dibutuhkan MySQL
# (Diperlukan untuk instalasi mysqlclient)
RUN apt-get update && apt-get install -y default-libmysqlclient-dev pkg-config gcc

WORKDIR /app

# Copy file requirements.txt, instal dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy kode aplikasi
COPY . .

# Perintah untuk menjalankan aplikasi
CMD ["python", "app.py"]

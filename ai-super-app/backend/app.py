from flask import Flask, render_template, request, jsonify, session, redirect, send_from_directory
import sqlite3
import os
from flask import Flask

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    template_folder="templates",
    static_folder=os.path.join(BASE_DIR, "../frontend/static"),
    static_url_path="/static"
)

app.secret_key = "mysecret123"

@app.route("/")
def home():
    return redirect("/login")

@app.route("/login")
def login_page():
    return render_template("login.html")

@app.route("/app")
def app_page():
    if "user" not in session:
        return redirect("/login")
    return render_template("app.html")

@app.route("/signup", methods=["POST"])
def signup():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"status": "fail"})

    conn = sqlite3.connect("database.db")
    c = conn.cursor()

    c.execute("CREATE TABLE IF NOT EXISTS users (username TEXT, password TEXT)")
    c.execute("INSERT INTO users (username, password) VALUES (?,?)",
              (username, password))

    conn.commit()
    conn.close()

    session["user"] = username
    return jsonify({"status": "success"})

@app.route("/login", methods=["POST"])
def login_api():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"status": "fail"})

    conn = sqlite3.connect("database.db")
    c = conn.cursor()

    c.execute("CREATE TABLE IF NOT EXISTS users (username TEXT, password TEXT)")
    c.execute("SELECT * FROM users WHERE username=? AND password=?",
              (username, password))

    user = c.fetchone()
    conn.close()

    if user:
        session["user"] = username
        return jsonify({"status": "success"})
    else:
        return jsonify({"status": "fail"})

@app.route("/logout")
def logout():
    session.pop("user", None)
    return redirect("/login")

# ✅ favicon fix
@app.route('/favicon.ico')
def favicon():
    return app.send_static_file('favicon.ico')

if __name__ == "__main__":
    app.run(debug=True)
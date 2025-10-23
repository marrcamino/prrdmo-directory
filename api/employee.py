from flask import Blueprint, jsonify, request
import sqlite3
import os
import time

employee_bp = Blueprint("employee", __name__, url_prefix="/api/employee")

DB_FILE = "db.sqlite"


@employee_bp.route("/", methods=["GET"])
def get_employees():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM employee")
    rows = cursor.fetchall()
    conn.close()
    employees = [
        {
            "employee_pk": r[0],
            "firstname": r[1],
            "lastname": r[2],
            "middlename": r[3],
            "extension": r[4],
            "sex": r[5],
            "birthday": r[6],
            "address": r[7],
            "email": r[8],
            "phone_num": r[9],
            "tin_id": r[10],
            "profile": r[11],
        }
        for r in rows
    ]
    return jsonify(employees)


@employee_bp.route("", methods=["POST"])
def create_employee():
    firstname = request.form.get("firstname")
    lastname = request.form.get("lastname")
    middlename = request.form.get("middlename") or None
    extension = request.form.get("extension") or None
    sex = int(request.form.get("sex"))
    birthday = request.form.get("birthday")
    address = request.form.get("address") or None
    email = request.form.get("email") or None
    phone_num = request.form.get("phone_num") or None
    tin_id = request.form.get("tin_id") or None

    profile_path = None
    if "profile" in request.files:
        file = request.files["profile"]
        if file.filename:
            UPLOAD_FOLDER = os.path.join(os.getcwd(), "profiles")
            os.makedirs(UPLOAD_FOLDER, exist_ok=True)
            filename = f"profile_{int(time.time())}.png"
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            # os.fsync(os.open(filepath, os.O_RDONLY))
            profile_path = os.path.join("profiles", filename)

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            """INSERT INTO employee 
            (firstname, lastname, middlename, extension, sex, birthday, address, email, phone_num, tin_id, profile) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                firstname,
                lastname,
                middlename,
                extension,
                sex,
                birthday,
                address,
                email,
                phone_num,
                tin_id,
                profile_path,
            ),
        )
        new_id = cursor.lastrowid

    return jsonify({"id": new_id, "profile": profile_path}), 201


@employee_bp.route("/<int:emp_id>", methods=["PUT"])
def update_employee(emp_id):
    data = request.json

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE employee 
            SET firstname=?, lastname=?, middlename=?, extension=?, sex=?, birthday=?, address=?, email=?, phone_num=?, tin_id=?
            WHERE employee_pk=?
            """,
            (
                data["firstname"],
                data["lastname"],
                data.get("middlename") or None,
                data.get("extension") or None,
                data["sex"],
                data["birthday"],
                data["address"] or None,
                data.get("email") or None,
                data.get("phone_num") or None,
                data.get("tin_id") or None,
                emp_id,
            ),
        )
        conn.commit()

    return jsonify({"status": "updated"})


@employee_bp.route("/profile/<int:employee_id>", methods=["PUT"])
def update_profile(employee_id: int):
    """Update or remove an employee's profile picture"""
    # Get the old profile path
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "SELECT profile FROM employee WHERE employee_pk = ?", (employee_id,)
        )
        row = cursor.fetchone()
        old_profile = row[0] if row else None

    profile_path = old_profile

    if "profile" in request.files:
        file = request.files["profile"]
        if file.filename:
            # Save new image
            UPLOAD_FOLDER = os.path.join(os.getcwd(), "profiles")
            os.makedirs(UPLOAD_FOLDER, exist_ok=True)
            filename = f"profile_{int(time.time())}.png"
            filepath = os.path.join(UPLOAD_FOLDER, filename)
            file.save(filepath)
            profile_path = os.path.join("profiles", filename)

            # Delete old image if it exists
            if old_profile:
                old_file_path = os.path.join(os.getcwd(), old_profile)
                if os.path.exists(old_file_path):
                    os.remove(old_file_path)
    else:
        # No file sent → remove existing profile
        if old_profile:
            old_file_path = os.path.join(os.getcwd(), old_profile)
            if os.path.exists(old_file_path):
                os.remove(old_file_path)
        profile_path = None

    # Update database
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE employee SET profile = ? WHERE employee_pk = ?",
            (profile_path, employee_id),
        )
        conn.commit()

    return jsonify({"profile": profile_path}), 200


@employee_bp.route("/<int:emp_id>", methods=["DELETE"])
def delete_employee(emp_id):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # fetch the profile path first
    cursor.execute("SELECT profile FROM employee WHERE employee_pk=?", (emp_id,))
    row = cursor.fetchone()
    profile_path = row[0] if row else None

    # delete th    firstname = request.form.get("firstname")e employee
    cursor.execute("DELETE FROM employee WHERE employee_pk=?", (emp_id,))
    conn.commit()
    conn.close()

    # delete profile image from storage if exists
    if profile_path:
        full_path = os.path.join(os.getcwd(), profile_path)
        if os.path.exists(full_path):
            os.remove(full_path)

    return jsonify({"status": "deleted"})

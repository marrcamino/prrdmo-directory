from flask import Blueprint, jsonify, request
import sqlite3
import os
import time


position_bp = Blueprint("position", __name__, url_prefix="/api/position")

DB_FILE = "db.sqlite"


@position_bp.route("/", methods=["GET"])
def get_positions():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM position")
    rows = cursor.fetchall()
    conn.close()
    positions = [
        {
            "position_pk": r[0],
            "division_fk": r[1],
            "employee_fk": r[2],
            "position_type": r[3],
            "position_title": r[4],
            "position_num": r[5],
            "position_alias": r[6],
        }
        for r in rows
    ]

    return jsonify(positions)


@position_bp.route("/employee", methods=["GET"])
def get_positions_with_employee():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT 
            p.position_pk,
            p.division_fk,
            p.employee_fk,
            p.position_type,
            p.position_num,
            p.position_title,
            p.position_alias,
            e.firstname,
            e.lastname,
            e.middlename,
            e.extension
        FROM position p
        LEFT JOIN employee e ON p.employee_fk = e.employee_pk
    """
    )

    rows = cursor.fetchall()
    conn.close()

    positions = [
        {
            "position_pk": r[0],
            "division_fk": r[1],
            "employee_fk": r[2],
            "position_type": r[3],
            "position_num": r[4],
            "position_title": r[5],
            "position_alias": r[6],
            "employee": (
                {
                    "firstname": r[7],
                    "lastname": r[8],
                    "middlename": r[9],
                    "extension": r[10],
                }
                if r[2]
                else None
            ),  # only attach if there’s an employee
        }
        for r in rows
    ]

    return jsonify(positions)


@position_bp.route("", methods=["POST"])
def create_position():
    division_fk = request.form.get("division_fk")
    position_type = request.form.get("position_type")
    position_title = request.form.get("position_title")
    position_alias = request.form.get("position_alias")
    position_num = request.form.get("position_num")

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO position (division_fk, employee_fk, position_type, position_title, position_num, position_alias) VALUES (?, ?, ?, ?, ?, ?)",
            (
                division_fk,
                None,
                position_type,
                position_title,
                position_num,
                position_alias,
            ),
        )
        new_id = cursor.lastrowid

    return jsonify({"id": new_id}), 201


@position_bp.route("/<int:position_id>/assignee", methods=["PUT"])
def update_assignee(position_id: int):
    """Assign or unassign an employee to a position"""
    data = request.get_json(silent=True)

    if data is None or "employee_id" not in data:
        return jsonify({"error": "Missing employee_id"}), 400

    employee_id = data["employee_id"]

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()

        # Check if position exists
        cursor.execute(
            "SELECT position_pk FROM position WHERE position_pk = ?", (position_id,)
        )
        if not cursor.fetchone():
            return jsonify({"error": "Position not found"}), 404

        if employee_id is not None:
            # Check if employee exists before assigning
            cursor.execute(
                "SELECT employee_pk FROM employee WHERE employee_pk = ?", (employee_id,)
            )
            if not cursor.fetchone():
                return jsonify({"error": "Employee not found"}), 404

        # Update position assignment (can be None)
        cursor.execute(
            "UPDATE position SET employee_fk = ? WHERE position_pk = ?",
            (employee_id, position_id),
        )
        conn.commit()

    return (
        jsonify(
            {
                "position_id": position_id,
                "employee_id": employee_id,  # will be None if unassigned
            }
        ),
        200,
    )


@position_bp.route("/<int:position_pk>", methods=["PUT"])
def update_position(position_pk):
    if not request.is_json:
        return (
            jsonify(
                {"success": False, "message": "Content-Type must be application/json"}
            ),
            415,
        )

    data = request.get_json()

    # Extract allowed fields (skip pk and employee_fk)
    division_fk = data.get("division_fk")
    position_type = data.get("position_type")
    position_title = data.get("position_title")
    position_alias = data.get("position_alias")
    position_num = data.get("position_num")

    # Validation (simple check – can be made stricter)
    if not all([division_fk, position_type, position_title, position_num]):
        return jsonify({"success": False, "message": "Missing required fields"}), 400

    try:
        with sqlite3.connect(DB_FILE) as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                UPDATE position
                SET division_fk = ?, 
                    position_type = ?, 
                    position_title = ?, 
                    position_alias = ?, 
                    position_num = ?
                WHERE position_pk = ?
                """,
                (
                    division_fk,
                    position_type,
                    position_title,
                    position_alias,
                    position_num,
                    position_pk,
                ),
            )
            if cursor.rowcount == 0:
                return jsonify({"success": False, "message": "Position not found"}), 404

            return jsonify({"success": True, "updated": position_pk}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@position_bp.route("/<int:pos_id>", methods=["DELETE"])
def delete_position(pos_id):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # check if position exists and whether it's assigned to an employee
    cursor.execute("SELECT employee_fk FROM position WHERE position_pk=?", (pos_id,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Position not found"}), 404

    employee_fk = row[0]
    if employee_fk is not None:
        conn.close()
        return (
            jsonify(
                {
                    "error": "This position cannot be deleted because it is currently assigned to an employee."
                }
            ),
            409,
        )

    # safe to delete
    cursor.execute("DELETE FROM position WHERE position_pk=?", (pos_id,))
    conn.commit()
    conn.close()

    return jsonify({"status": "deleted"}), 200

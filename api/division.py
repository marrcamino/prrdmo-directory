from flask import Blueprint, jsonify, request
import sqlite3
import os
import time

division_bp = Blueprint("division", __name__, url_prefix="/api/division")

DB_FILE = "db.sqlite"


@division_bp.route("/", methods=["GET"])
def get_divisions():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM division")
    rows = cursor.fetchall()
    conn.close()
    division = [
        {
            "division_pk": r[0],
            "division_order": r[1],
            "division_title": r[2],
        }
        for r in rows
    ]
    return jsonify(division)


@division_bp.route("", methods=["POST"])
def create_division():
    division_title = request.form.get("division_title")
    division_order = request.form.get("division_order")

    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO division (division_order,division_title) VALUES (?, ?)",
            (
                division_order,
                division_title,
            ),
        )
        new_id = cursor.lastrowid

    return jsonify({"id": new_id}), 201


@division_bp.route("/order", methods=["PUT"])
def update_division_order():
    if not request.is_json:
        return (
            jsonify(
                {"success": False, "message": "Content-Type must be application/json"}
            ),
            415,
        )

    data = request.get_json()
    divisions = data.get("divisions", [])

    if not isinstance(divisions, list) or not divisions:
        return (
            jsonify(
                {"success": False, "message": "divisions must be a non-empty list"}
            ),
            400,
        )

    params = []
    for d in divisions:
        try:
            pk = int(d["division_pk"])
            order = int(d["division_order"])
        except (KeyError, TypeError, ValueError):
            return (
                jsonify(
                    {
                        "success": False,
                        "message": "Each division must include integer 'division_pk' and 'division_order'",
                    }
                ),
                400,
            )
        params.append((order, pk))

    try:
        with sqlite3.connect(DB_FILE) as conn:
            cursor = conn.cursor()
            cursor.executemany(
                "UPDATE division SET division_order = ? WHERE division_pk = ?",
                params,
            )
            return jsonify({"success": True, "updated": len(params)}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@division_bp.route("/<int:div_id>", methods=["PATCH"])
def update_division(div_id):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    data = request.get_json()
    new_title = data["division_title"]  # assume always provided

    cursor.execute(
        "UPDATE division SET division_title=? WHERE division_pk=?",
        (new_title, div_id),
    )
    conn.commit()
    conn.close()

    return jsonify({"status": "updated"})


@division_bp.route("/<int:div_id>", methods=["DELETE"])
def delete_division(div_id):
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()

    # get the order of the division being deleted
    cursor.execute("SELECT division_order FROM division WHERE division_pk=?", (div_id,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        return jsonify({"error": "Division not found"}), 404

    deleted_order = row[0]

    # delete the division
    cursor.execute("DELETE FROM division WHERE division_pk=?", (div_id,))

    # shift down the order of all following divisions
    cursor.execute(
        "UPDATE division SET division_order = division_order - 1 WHERE division_order > ?",
        (deleted_order,),
    )

    conn.commit()

    # fetch all divisions again, ordered properly
    cursor.execute(
        "SELECT division_pk, division_title, division_order FROM division ORDER BY division_order ASC"
    )
    divisions = cursor.fetchall()

    conn.close()

    # convert rows to dicts for JSON response
    divisions_list = [
        {"division_pk": row[0], "division_title": row[1], "division_order": row[2]}
        for row in divisions
    ]

    return jsonify({"status": "deleted", "divisions": divisions_list}), 200

"""Minimal Flask application for the Business Support Center."""

from flask import Flask, jsonify


def create_app() -> Flask:
    """Create and configure the Flask application."""
    app = Flask(__name__)

    @app.get("/api/health")
    def health_check():
        """Return a simple status response for availability checks."""
        return jsonify({"status": "ok", "service": "business-support-backend"}), 200

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000)

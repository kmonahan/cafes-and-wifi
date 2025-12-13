import os
from functools import wraps

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_login import UserMixin, LoginManager, login_user, current_user
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Integer, String, Boolean
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from werkzeug.security import generate_password_hash, check_password_hash

load_dotenv()

app = Flask(__name__)


# CREATE DB
class Base(DeclarativeBase):
    pass


# Connect to Database
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('SQLALCHEMY_DATABASE_URI')
app.config['SECRET_KEY'] = os.environ.get('FLASK_KEY')
db = SQLAlchemy(model_class=Base)
db.init_app(app)

login_manager = LoginManager()
login_manager.init_app(app)


class User(db.Model, UserMixin):
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(250), unique=True, nullable=False)
    password: Mapped[str] = mapped_column(String(250), nullable=False)


class Cafe(db.Model):
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(250), unique=True, nullable=False)
    map_url: Mapped[str] = mapped_column(String(500), nullable=False)
    img_url: Mapped[str] = mapped_column(String(500), nullable=False)
    location: Mapped[str] = mapped_column(String(250), nullable=False)
    seats: Mapped[str] = mapped_column(String(250), nullable=False)
    has_toilet: Mapped[bool] = mapped_column(Boolean, nullable=False)
    has_sockets: Mapped[bool] = mapped_column(Boolean, nullable=False)
    has_wifi: Mapped[bool] = mapped_column(Boolean, nullable=False)
    can_take_calls: Mapped[bool] = mapped_column(Boolean, nullable=False)
    coffee_price: Mapped[str] = mapped_column(String(250), nullable=True)

    def to_dict(self):
        return {column.name: getattr(self, column.name) for column in self.__table__.columns}


with app.app_context():
    db.create_all()

def admin_only(function):
    @wraps(function)
    def admin_only_wrapper(*args, **kwargs):
        if current_user is None or current_user.id != 1:
            return login_manager.unauthorized()
        else:
            return function(*args, **kwargs)

    return admin_only_wrapper


@app.route("/all")
def all_cafes():
    cafes = db.session.execute(db.select(Cafe)).scalars().all()
    cafes_as_dict = [cafe.to_dict() for cafe in cafes]
    return jsonify(cafes_as_dict)


@app.route("/add", methods=['POST'])
def add_cafe():
    data = request.get_json()
    try:
        new_cafe = Cafe(name=data['name'], map_url=data['map_url'], img_url=data['img_url'], location=data['location'],
                        seats=data['seats'], has_toilet=bool(data['has_toilet']), has_wifi=bool(data['has_wifi']),
                        has_sockets=bool(data['has_sockets']), can_take_calls=bool(data['can_take_calls']),
                        coffee_price=data['coffee_price'])
        db.session.add(new_cafe)
        db.session.commit()
        return jsonify(response={
            "success": "Successfully added the new cafe."
        })
    except KeyError as e:
        return jsonify(error={
            "error": "Missing required value",
            "field": str(e)
        }), 400


@app.route("/register", methods=['POST'])
def register():
    data = request.get_json()
    user = db.session.execute(db.select(User).filter_by(email=data['email'])).scalar_one_or_none()
    if user is None:
        new_user = User(email=data['email'], password=generate_password_hash(data['password']))
        db.session.add(new_user)
        db.session.commit()
        login_user(new_user)
        return jsonify(response={
            "success": "Successfully created a user account."
        })
    else:
        return jsonify(error={
            "error": "You already have an account. Please log in instead."
        }), 400

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = db.session.execute(db.select(User).filter_by(email=data['email'])).scalar_one_or_none()
    if user is None:
        return jsonify(error={
            "error": "No user account found for that email address."
        }), 400
    password_match = check_password_hash(user.password, data['password'])
    if not password_match:
        return jsonify(error={
            "error": "Incorrect password. Please try again."
        }), 400
    login_user(user)
    return jsonify(response={
        "message": "You have successfully logged in",
        "userId": user.id
    })


@app.route("/delete/<int:cafe_id>", methods=['DELETE'])
@admin_only
def delete_cafe(cafe_id: int):
    cafe = db.get_or_404(Cafe, cafe_id)
    db.session.delete(cafe)
    db.session.commit()
    return jsonify(response={
        "success": "Successfully deleted cafe"
    })

@login_manager.user_loader
def load_user(user_id):
    user = db.session.execute(db.select(User).filter_by(id=user_id)).scalar_one_or_none()
    return user


if __name__ == '__main__':
    app.run(debug=True)

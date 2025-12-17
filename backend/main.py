import os
from functools import wraps

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, current_user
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
app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY')
app.config['JWT_VERIFY_SUB'] = False

db = SQLAlchemy(model_class=Base)
jwt = JWTManager(app)
db.init_app(app)


class User(db.Model):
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


@jwt.user_identity_loader
def user_identity_lookup(user):
    return user.id


@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    identity = jwt_data["sub"]
    return User.query.filter_by(id=identity).one_or_none()


def admin_only(function):
    @wraps(function)
    def admin_only_wrapper(*args, **kwargs):
        if current_user is None or current_user.id != 1:
            return jsonify("You cannot access that route"), 403
        else:
            return function(*args, **kwargs)

    return admin_only_wrapper


@app.route("/all")
def all_cafes():
    cafes = db.session.execute(db.select(Cafe)).scalars().all()
    cafes_as_dict = [cafe.to_dict() for cafe in cafes]
    return jsonify(cafes_as_dict)


@app.route("/cafe/<int:cafe_id>", methods=['GET'])
def cafe_by_id(cafe_id: int):
    cafe = Cafe.query.get_or_404(cafe_id)
    return jsonify({"cafe": cafe.to_dict()})

@jwt_required
@app.route("/edit/<int:cafe_id>", methods=['PATCH'])
def edit_cafe(cafe_id: int):
    cafe = Cafe.query.get_or_404(cafe_id)
    data = request.get_json()
    try:
        cafe.name = data['name']
        cafe.map_url = data['map_url']
        cafe.img_url = data['img_url']
        cafe.location = data['location']
        cafe.seats = data['seats']
        cafe.has_toilet = bool(data['has_toilet'])
        cafe.has_wifi =  bool(data['has_wifi'])
        cafe.has_sockets =  bool(data['has_sockets'])
        cafe.can_take_calls =  bool(data['can_take_calls'])
        cafe.coffee_price = data['coffee_price']
        db.session.commit()
        return jsonify({
            "success": "Successfully updated the cafe."
        })
    except KeyError as e:
        return jsonify({
            "message": f"Missing required value: {str(e)}",
        }), 400

@jwt_required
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
        return jsonify(response={
            "success": "Successfully created a user account."
        })
    else:
        return jsonify({
            "error": "You already have an account. Please log in instead."
        }), 400


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data['email']).one_or_none()
    if user is None:
        return jsonify({
            "error": "No user account found for that email address."
        }), 401
    password_match = check_password_hash(user.password, data['password'])
    if not password_match:
        return jsonify({
            "error": "Incorrect password. Please try again."
        }), 401
    access_token = create_access_token(identity=user)
    return jsonify({
        "message": "You have successfully logged in",
        "access_token": access_token,
        "admin": user.id == 1
    })


@app.route("/delete/<int:cafe_id>", methods=['DELETE'])
@admin_only
@jwt_required()
def delete_cafe(cafe_id: int):
    cafe = db.get_or_404(Cafe, cafe_id)
    db.session.delete(cafe)
    db.session.commit()
    return jsonify(response={
        "success": "Successfully deleted cafe"
    })


if __name__ == '__main__':
    app.run(debug=True)

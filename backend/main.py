from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import Integer, String, Boolean
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

app = Flask(__name__)

# CREATE DB
class Base(DeclarativeBase):
    pass


# Connect to Database
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///cafes.db'
db = SQLAlchemy(model_class=Base)
db.init_app(app)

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

if __name__ == '__main__':
    app.run(debug=True)
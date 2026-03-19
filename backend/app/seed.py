from app.db import SessionLocal, engine, Base
from app.models import Product, Plan, Addon


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    if db.query(Product).first():
        print("Database already seeded.")
        db.close()
        return

    sim = Product(name="SIM", description="Mobile SIM card services")
    internet = Product(name="Internet", description="Home internet services")
    tv = Product(name="Television", description="TV streaming services")
    db.add_all([sim, internet, tv])
    db.flush()

    plans = [
        Plan(product_id=sim.id, name="Student", description="Perfect for students", base_price=19.99),
        Plan(product_id=sim.id, name="Family", description="Share with your family", base_price=39.99),
        Plan(product_id=sim.id, name="Business", description="For professionals", base_price=59.99),
        Plan(product_id=internet.id, name="Basic", description="Essential internet", base_price=29.99),
        Plan(product_id=internet.id, name="Premium", description="High-speed internet", base_price=49.99),
        Plan(product_id=tv.id, name="Standard", description="Popular channels", base_price=14.99),
        Plan(product_id=tv.id, name="Premium", description="All channels included", base_price=24.99),
    ]
    db.add_all(plans)

    addons = [
        Addon(product_id=sim.id, name="10GB Data Pack", description="Extra 10GB data", base_price=9.99, unit_label="pack", has_quantity=True),
        Addon(product_id=sim.id, name="International Calls", description="Unlimited intl calls", base_price=4.99),
        Addon(product_id=sim.id, name="Insurance", description="Device protection", base_price=2.99),
        Addon(product_id=internet.id, name="Static IP", description="Dedicated IP address", base_price=5.99),
        Addon(product_id=internet.id, name="Mesh Extender", description="Extend WiFi coverage", base_price=7.99, unit_label="unit", has_quantity=True),
        Addon(product_id=tv.id, name="Premium Channels", description="HBO, Showtime & more", base_price=11.99),
        Addon(product_id=tv.id, name="Extra Screen", description="Additional viewing screen", base_price=4.99, unit_label="screen", has_quantity=True),
    ]
    db.add_all(addons)

    db.commit()
    db.close()
    print("Database seeded successfully.")


if __name__ == "__main__":
    seed()

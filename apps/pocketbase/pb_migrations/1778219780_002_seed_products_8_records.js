/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("products");

  const record0 = new Record(collection);
    record0.set("name", "Healthy Kibble");
    record0.set("description", "Nutritious and delicious kibble for your pet's health");
    record0.set("price", 499);
    record0.set("category", "Food");
    record0.set("stock", 50);
  try {
    app.save(record0);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record1 = new Record(collection);
    record1.set("name", "Interactive Toy");
    record1.set("description", "Engaging toy to keep your pet entertained and active");
    record1.set("price", 699);
    record1.set("category", "Toys");
    record1.set("stock", 30);
  try {
    app.save(record1);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record2 = new Record(collection);
    record2.set("name", "Cozy Pet Bed");
    record2.set("description", "Comfortable and soft bed for your pet's rest");
    record2.set("price", 1299);
    record2.set("category", "Beds");
    record2.set("stock", 20);
  try {
    app.save(record2);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record3 = new Record(collection);
    record3.set("name", "Grooming Kit");
    record3.set("description", "Complete grooming kit for pet care and hygiene");
    record3.set("price", 899);
    record3.set("category", "Grooming");
    record3.set("stock", 25);
  try {
    app.save(record3);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record4 = new Record(collection);
    record4.set("name", "Pet Collar");
    record4.set("description", "Stylish and durable collar for your pet");
    record4.set("price", 399);
    record4.set("category", "Accessories");
    record4.set("stock", 40);
  try {
    app.save(record4);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record5 = new Record(collection);
    record5.set("name", "Chew Toys");
    record5.set("description", "Safe and fun chew toys for dental health");
    record5.set("price", 299);
    record5.set("category", "Toys");
    record5.set("stock", 35);
  try {
    app.save(record5);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record6 = new Record(collection);
    record6.set("name", "Pet Shampoo");
    record6.set("description", "Gentle and effective shampoo for pet grooming");
    record6.set("price", 599);
    record6.set("category", "Grooming");
    record6.set("stock", 45);
  try {
    app.save(record6);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record7 = new Record(collection);
    record7.set("name", "Food Bowl Set");
    record7.set("description", "Durable food and water bowl set for pets");
    record7.set("price", 449);
    record7.set("category", "Accessories");
    record7.set("stock", 50);
  try {
    app.save(record7);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})

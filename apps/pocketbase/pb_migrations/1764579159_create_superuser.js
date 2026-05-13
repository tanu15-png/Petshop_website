/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
    const superusers = app.findCollectionByNameOrId("_superusers")

    const record = new Record(superusers)

    record.set("email", "15.tanuverma@gmail.com")
    record.set("password", "tanu123!")
    record.set("passwordConfirm", "tanu123!")

    app.save(record)

    console.log("Superuser created")
})
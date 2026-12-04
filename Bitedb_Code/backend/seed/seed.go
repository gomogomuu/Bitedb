package seed

import (
	"log"

	"github.com/Bwendach/bitedb/model"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func Seed(db *gorm.DB) {
	var count int64
	db.Model(&model.User{}).Count(&count)
	if count > 0 {
		return
	}

	nikki := model.User{Username: "nikki", Email: "nikki@bitedb.com", Password: hash("nikki123")}
	bear := model.User{Username: "bear", Email: "bear@bitedb.com", Password: hash("bear123")}
	db.Create(&nikki)
	db.Create(&bear)

	recipes := []model.Recipe{
		{
			UserID:      nikki.ID,
			Title:       "Butter Tteok (Korean Butter Rice Cakes)",
			Description: "Chewy Korean rice cakes pan-fried in butter, tossed with sugar and a pinch of salt. A viral 3-ingredient snack that's crisp outside, soft and stretchy inside.",
			Ingredients: `250 g fresh tteok (Korean rice cakes)
2 tbsp unsalted butter
1 tbsp white sugar
1/4 tsp flaky sea salt
1 tsp toasted sesame seeds (optional)`,
			Instructions: `1. If using refrigerated or frozen tteok, soak in warm water for 10 minutes until softened, then drain well and pat dry.
2. Melt the butter in a non-stick pan over medium heat until foaming.
3. Add the tteok in a single layer and pan-fry for 6-8 minutes, turning often, until golden and blistered on all sides.
4. Turn off the heat, sprinkle over the sugar and salt, and toss quickly so the sugar coats but does not fully melt.
5. Scatter with sesame seeds and serve immediately while warm and chewy.`,
			ImageURL: "/api/uploads/butter-tteok.jpg",
		},
		{
			UserID:      bear.ID,
			Title:       "Spaghetti Aglio e Olio",
			Description: "The classic Roman midnight pasta: garlic gently fried in good olive oil with chili, tossed with spaghetti and parsley. Ready in 20 minutes with pantry staples.",
			Ingredients: `200 g spaghetti
4 cloves garlic, thinly sliced
6 tbsp extra-virgin olive oil
1/2 tsp red chili flakes
1 handful fresh parsley, finely chopped
Salt, to taste
Grated Parmesan, to serve (optional)`,
			Instructions: `1. Bring a large pot of well-salted water to a boil and cook the spaghetti until just shy of al dente. Reserve 1 cup of pasta water before draining.
2. While the pasta cooks, warm the olive oil in a large pan over low-medium heat. Add the sliced garlic and chili flakes and cook gently for 2-3 minutes until the garlic is pale gold and fragrant. Do not let it brown.
3. Add a splash of the reserved pasta water to the pan to stop the cooking and create a light sauce.
4. Add the drained spaghetti and toss vigorously, adding more pasta water a little at a time until glossy and emulsified.
5. Off the heat, stir through the parsley and a pinch of salt. Serve with Parmesan if you like.`,
			ImageURL: "/api/uploads/aglio-e-olio-scaled.jpg",
		},
		{
			UserID:      nikki.ID,
			Title:       "Classic French Toast",
			Description: "Thick slices of bread soaked in a vanilla-cinnamon custard and fried in butter until golden. Perfect weekend breakfast, finished with maple syrup.",
			Ingredients: `4 thick slices brioche or day-old bread
2 large eggs
120 ml whole milk
1 tbsp sugar
1/2 tsp vanilla extract
1/4 tsp ground cinnamon
1 pinch salt
2 tbsp butter, for frying
Maple syrup and icing sugar, to serve`,
			Instructions: `1. In a shallow dish, whisk together the eggs, milk, sugar, vanilla, cinnamon and salt until smooth.
2. Soak each slice of bread in the custard for about 20-30 seconds per side, letting it absorb without falling apart.
3. Melt 1 tbsp butter in a non-stick pan over medium heat.
4. Fry the soaked slices for 2-3 minutes per side until deep golden and set, adding more butter as needed.
5. Serve hot, dusted with icing sugar and drizzled generously with maple syrup.`,
			ImageURL: "/api/uploads/french-toast.jpg",
		},
	}
	for i := range recipes {
		db.Create(&recipes[i])
	}

	reviews := []model.RecipeReview{
		{RecipeID: recipes[0].ID, UserID: bear.ID, Rating: 5, Review: "So chewy and addictive. Made it twice in one day!"},
		{RecipeID: recipes[1].ID, UserID: nikki.ID, Rating: 4, Review: "Simple and delicious. I added a little extra chili."},
		{RecipeID: recipes[2].ID, UserID: bear.ID, Rating: 5, Review: "Best french toast recipe, the custard ratio is perfect."},
	}
	for i := range reviews {
		db.Create(&reviews[i])
	}

	log.Println("database seeded")
}

func hash(password string) string {
	h, _ := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	return string(h)
}

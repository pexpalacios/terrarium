### Scenes

"scene id": {
	"init": true, //only for the first scene
	"text": [
		"",
		""
	],
	"image": "url", //should be routed to public/img/ by default. can be changed later
	"alt": "for the image",
	"choices": [
		{ "id": "id", "icon": "", "time": 0, "target": "next scene id" },
		{ "id": "id", "icon": "", "time": 0, "target": "next scene id" }
	]
},

"secene id": {
	"text": [
		"",
		""
	],
	"choices": {
		"id": {
			"text": "",
			"hint": ""
		},
		"id": {
			"text": "",
			"hint": ""
		},
	}
}

### Dialogues

"dialogue id": {
	"speaker": "NPC name",
	"text": [
		"",
		""
	],
	"choices": [
		{ "text": "", "target": "next scene id" },
		{ "text": "", "target": "next scene id" }
	]
},

### Locations

{
	"location": {
		"minimap-icon": "",
		"spots": [
			{"id": "loc-1", "x": 15, "y": 70},
			{"id": "loc-2", "x": 45, "y": 80},
			{"id": "loc-3", "x": 75, "y": 60}
		] ,
		"bg-img": {
			"sunny-dawn": "",
			"sunny-noon": "",
			"sunny-sunset": "",
			"sunny-night": "",
			"cloudy-dawn": "",
			"cloudy-noon": "",
			"cloudy-sunset": "",
			"cloudy-night": "",
			"rainy-dawn": "",
			"rainy-noon": "",
			"rainy-sunset": "",
			"rainy-night": ""
		},
		"minigame": "null"
	},
}

### Bugs

{
	"bug_00": {
		"name": "",
		"name_es": "",
		"type": ["bigger family", "specific family"] // ["insect", "beetle"]
		"color": "",
		"locations": ["location"],
		"time": ["dawn", "noon", "sunset", "night"],
		"weather": ["sunny", "cloudy", "rainy"],
		"probability": 0.5,
		"image": "",
		"locked": "",
		"clue": ""
	}
}
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { prisma } from './config/db.ts';

dotenv.config();

const users = [
  { name: 'Admin User', email: 'admin@shelter.com', role: 'admin', approved: true },
  { name: 'Staff Member', email: 'staff@shelter.com', role: 'staff', approved: true },
  { name: 'John Adopter', email: 'adopter@test.com', role: 'adopter', approved: true },
  { name: 'Vol User', email: 'volunteer@test.com', role: 'volunteer', approved: true },
  { name: 'Dr. Vet', email: 'vet@shelter.com', role: 'vet', approved: true }
] as const;

const pets = [
  {
    name: 'German Shepherd',
    breed: 'German Shepherd',
    lifespan: '9-13 years',
    color: 'Black and tan',
    traits: ['Obedient', 'Intelligent', 'Loyal'],
    comment: 'Confident and highly trainable companion dog.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/german-shepherd/n02106662_24110.jpg'
  },
  {
    name: 'Bulldog',
    breed: 'Bulldog',
    lifespan: '8-10 years',
    color: 'Brindle and white',
    traits: ['Calm', 'Friendly', 'Courageous'],
    comment: 'Gentle and affectionate dog that bonds strongly with families.',
    age: 4,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/bulldog-english/bunz.jpg'
  },
  {
    name: 'Labrador Retriever',
    breed: 'Labrador Retriever',
    lifespan: '10-12 years',
    color: 'Black, yellow, or chocolate',
    traits: ['Smart', 'Gentle', 'Trainable'],
    comment: 'Friendly and intelligent breed known for obedience and service work.',
    age: 2,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/labrador/n02099712_3185.jpg'
  },
  {
    name: 'Golden Retriever',
    breed: 'Golden Retriever',
    lifespan: '10-12 years',
    color: 'Golden',
    traits: ['Intelligent', 'Friendly', 'Devoted'],
    comment: 'Loyal, patient, and very eager to please during training.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/retriever-golden/Z6A_4193-Edit-Edit_200806.jpg'
  },
  {
    name: 'Siberian Husky',
    breed: 'Siberian Husky',
    lifespan: '12-14 years',
    color: 'Black and white',
    traits: ['Energetic', 'Intelligent', 'Social'],
    comment: 'Athletic and intelligent working breed that loves activity.',
    age: 3,
    gender: 'Male',
    status: 'Pending',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/husky/enola-vpr-01.jpg'
  },
  {
    name: 'French Bulldog',
    breed: 'French Bulldog',
    lifespan: '10-12 years',
    color: 'Fawn and brindle',
    traits: ['Playful', 'Alert', 'Affectionate'],
    comment: 'Smart apartment-friendly dog with a fun and loving personality.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/bulldog-french/n02108915_10204.jpg'
  },
  {
    name: 'Beagle',
    breed: 'Beagle',
    lifespan: '12-15 years',
    color: 'Tri-color',
    traits: ['Curious', 'Friendly', 'Smart'],
    comment: 'Cheerful and intelligent scent hound with a loving temperament.',
    age: 4,
    gender: 'Male',
    status: 'Pending',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/beagle/n02088364_13478.jpg'
  },
  {
    name: 'Poodle',
    breed: 'Poodle',
    lifespan: '12-15 years',
    color: 'White',
    traits: ['Obedient', 'Intelligent', 'Active'],
    comment: 'Exceptionally smart breed that learns commands quickly.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/poodle-standard/n02113799_5975.jpg'
  },
  {
    name: 'Chihuahua',
    breed: 'Chihuahua',
    lifespan: '12-20 years',
    color: 'Fawn',
    traits: ['Alert', 'Devoted', 'Intelligent'],
    comment: 'Tiny but bold dog with a bright and loyal personality.',
    age: 2,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/chihuahua/n02085620_4673.jpg'
  },
  {
    name: 'Alaskan Malamute',
    breed: 'Alaskan Malamute',
    lifespan: '10-14 years',
    color: 'Gray and white',
    traits: ['Strong', 'Loyal', 'Friendly'],
    comment: 'Powerful and intelligent sled dog that thrives with exercise.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/malamute/n02110063_13075.jpg'
  },
  {
    name: 'Dachshund',
    breed: 'Dachshund',
    lifespan: '12-16 years',
    color: 'Red and tan',
    traits: ['Brave', 'Clever', 'Independent'],
    comment: 'Smart and spirited breed known for fearless behavior.',
    age: 5,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/dachshund/reese.jpg'
  },
  {
    name: 'Airedale Terrier',
    breed: 'Airedale Terrier',
    lifespan: '10-13 years',
    color: 'Tan with black saddle',
    traits: ['Alert', 'Intelligent', 'Confident'],
    comment: 'Versatile and intelligent terrier with strong obedience potential.',
    age: 4,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/airedale/n02096051_4220.jpg'
  },
  {
    name: 'Pug',
    breed: 'Pug',
    lifespan: '12-15 years',
    color: 'Fawn',
    traits: ['Charming', 'Playful', 'Loving'],
    comment: 'Affectionate companion dog with a cheerful and smart nature.',
    age: 2,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/pug/Alf.jpg'
  },
  {
    name: 'Rottweiler',
    breed: 'Rottweiler',
    lifespan: '9-10 years',
    color: 'Black and mahogany',
    traits: ['Obedient', 'Loyal', 'Confident'],
    comment: 'Strong, trainable, and deeply devoted to family members.',
    age: 4,
    gender: 'Male',
    status: 'Pending',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/rottweiler/n02106550_6130.jpg'
  },
  {
    name: 'Affenpinscher',
    breed: 'Affenpinscher',
    lifespan: '12-15 years',
    color: 'Black and gray',
    traits: ['Curious', 'Playful', 'Intelligent'],
    comment: 'Small but bold dog with quick learning ability and spirit.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/affenpinscher/n02110627_7013.jpg'
  },
  {
    name: 'American Staffordshire Terrier',
    breed: 'American Staffordshire Terrier',
    lifespan: '12-16 years',
    color: 'Brindle and white',
    traits: ['Smart', 'Courageous', 'Loyal'],
    comment: 'Intelligent, people-oriented breed that responds well to structure.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/terrier-american/n02093428_10164.jpg'
  },
  {
    name: 'Australian Shepherd',
    breed: 'Australian Shepherd',
    lifespan: '12-15 years',
    color: 'Blue merle',
    traits: ['Energetic', 'Obedient', 'Intelligent'],
    comment: 'High-energy herding dog that excels with training and tasks.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Dog',
    imageUrl: 'https://images.pexels.com/photos/58997/pexels-photo-58997.jpeg?auto=compress&cs=tinysrgb&w=1200'
  },
  {
    name: 'Border Collie',
    breed: 'Border Collie',
    lifespan: '12-15 years',
    color: 'Black and white',
    traits: ['Highly intelligent', 'Agile', 'Obedient'],
    comment: 'One of the smartest breeds, extremely focused and trainable.',
    age: 3,
    gender: 'Female',
    status: 'UnderTreatment',
    species: 'Dog',
    imageUrl: 'https://images.dog.ceo/breeds/collie-border/caesar.jpg'
  },
  {
    name: 'Bombay cat',
    breed: 'Bombay',
    lifespan: '12-16 years',
    color: 'Jet black',
    traits: ['Smart', 'Intelligent', 'Affectionate'],
    comment: 'Sleek, intelligent, and very people-oriented indoor companion.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/5iYq9NmT1.jpg'
  },
  {
    name: 'Siberian cat',
    breed: 'Siberian',
    lifespan: '11-18 years',
    color: 'Brown tabby',
    traits: ['Intelligent', 'Agile', 'Loyal'],
    comment: 'Strong, intelligent cat that forms close family bonds.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/3bkZAjRh1.jpg'
  },
  {
    name: 'Russian Blue',
    breed: 'Russian Blue',
    lifespan: '15-20 years',
    color: 'Blue-gray',
    traits: ['Gentle', 'Smart', 'Quiet'],
    comment: 'Calm and intelligent cat known for loyalty and grace.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/Rhj-JsTLP.jpg'
  },
  {
    name: 'Devon Rex',
    breed: 'Devon Rex',
    lifespan: '10-15 years',
    color: 'Blue and cream',
    traits: ['Playful', 'Intelligent', 'Social'],
    comment: 'Energetic and clever cat that loves interaction and games.',
    age: 2,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/4RzEwvyzz.png'
  },
  {
    name: 'Norwegian Forest Cat',
    breed: 'Norwegian Forest Cat',
    lifespan: '12-16 years',
    color: 'Brown and white',
    traits: ['Independent', 'Smart', 'Gentle'],
    comment: 'Majestic and intelligent long-haired cat with a calm temperament.',
    age: 4,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/06dgGmEOV.jpg'
  },
  {
    name: 'Munchkin cat',
    breed: 'Munchkin',
    lifespan: '12-15 years',
    color: 'Cream orange',
    traits: ['Playful', 'Curious', 'Friendly'],
    comment: 'Small-legged but very smart cat with an outgoing personality.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/j5cVSqLer.jpg'
  },
  {
    name: 'Balinese cat',
    breed: 'Balinese',
    lifespan: '12-20 years',
    color: 'Cream with dark points',
    traits: ['Intelligent', 'Vocal', 'Affectionate'],
    comment: 'Elegant, smart, and very responsive to family members.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/13MkvUreZ.jpg'
  },
  {
    name: 'American Bobtail',
    breed: 'American Bobtail',
    lifespan: '13-15 years',
    color: 'Brown tabby',
    traits: ['Smart', 'Adaptable', 'Playful'],
    comment: 'Intelligent and affectionate cat known for dog-like behavior.',
    age: 4,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/hBXicehMA.jpg'
  },
  {
    name: 'Oriental Shorthair',
    breed: 'Oriental',
    lifespan: '12-15 years',
    color: 'White and pink',
    traits: ['Obedient', 'Smart', 'Social'],
    comment: 'Highly intelligent cat that enjoys training and companionship.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/LutjkZJpH.jpg'
  },
  {
    name: 'American Curl',
    breed: 'American Curl',
    lifespan: '12-16 years',
    color: 'Silver tabby',
    traits: ['Curious', 'Smart', 'Gentle'],
    comment: 'Friendly and intelligent cat that stays playful into adulthood.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/xnsqonbjW.jpg'
  },
  {
    name: 'Chartreux',
    breed: 'Chartreux',
    lifespan: '11-15 years',
    color: 'Blue-gray',
    traits: ['Quiet', 'Intelligent', 'Loyal'],
    comment: 'Calm, observant, and intelligent companion with a sweet nature.',
    age: 4,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/j6oFGLpRG.jpg'
  },
  {
    name: 'Japanese Bobtail',
    breed: 'Japanese Bobtail',
    lifespan: '12-16 years',
    color: 'White calico',
    traits: ['Active', 'Intelligent', 'Friendly'],
    comment: 'Smart and energetic cat that enjoys people and play.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/-tm9-znzl.jpg'
  },
  {
    name: 'American Wirehair',
    breed: 'American Wirehair',
    lifespan: '12-18 years',
    color: 'Brown tabby and white',
    traits: ['Easygoing', 'Smart', 'Affectionate'],
    comment: 'Relaxed but intelligent cat that adapts well to families.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/8D--jCd21.jpg'
  },
  {
    name: 'Manx Cat',
    breed: 'Manx',
    lifespan: '12-14 years',
    color: 'Dark tabby',
    traits: ['Loyal', 'Playful', 'Intelligent'],
    comment: 'Strong and smart cat with a loyal, dog-like personality.',
    age: 4,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/fhYh2PDcC.jpg'
  },
  {
    name: 'Turkish Angora',
    breed: 'Turkish Angora',
    lifespan: '12-18 years',
    color: 'White',
    traits: ['Graceful', 'Intelligent', 'Social'],
    comment: 'Elegant, smart cat that enjoys attention and interactive play.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/7CGV6WVXq.jpg'
  },
  {
    name: 'Egyptian Mau',
    breed: 'Egyptian Mau',
    lifespan: '12-15 years',
    color: 'Silver spotted',
    traits: ['Agile', 'Intelligent', 'Alert'],
    comment: 'Fast and intelligent breed with a strong hunting instinct.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/TuSyTkt2n.jpg'
  },
  {
    name: 'Cornish Rex',
    breed: 'Cornish Rex',
    lifespan: '11-15 years',
    color: 'Black and white',
    traits: ['Active', 'Intelligent', 'Obedient'],
    comment: 'Very playful and smart cat that learns routines quickly.',
    age: 2,
    gender: 'Male',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/unX21IBVB.jpg'
  },
  {
    name: 'Ragamuffin',
    breed: 'Ragamuffin',
    lifespan: '12-16 years',
    color: 'Cream and white',
    traits: ['Gentle', 'Sweet', 'Intelligent'],
    comment: 'Calm, cuddly, and smart cat that thrives on companionship.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Cat',
    imageUrl: 'https://cdn2.thecatapi.com/images/SMuZx-bFM.jpg'
  },
  {
    name: 'Sun Conure',
    breed: 'Conure',
    lifespan: '20-30 years',
    color: 'Yellow and orange',
    traits: ['Social', 'Smart', 'Playful'],
    comment: 'A bright and cheerful bird that enjoys bonding with people.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Bird',
    imageUrl: 'https://loremflickr.com/1200/800/sun-conure?lock=201'
  },
  {
    name: 'Cockatiel',
    breed: 'Cockatiel',
    lifespan: '15-25 years',
    color: 'Gray and yellow',
    traits: ['Gentle', 'Intelligent', 'Friendly'],
    comment: 'Sweet companion bird that can learn whistles and simple tricks.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Bird',
    imageUrl: 'https://loremflickr.com/1200/800/cockatiel?lock=202'
  },
  {
    name: 'Budgerigar',
    breed: 'Budgie',
    lifespan: '7-15 years',
    color: 'Green and yellow',
    traits: ['Curious', 'Active', 'Smart'],
    comment: 'Tiny but very intelligent bird that loves playful interaction.',
    age: 1,
    gender: 'Female',
    status: 'Available',
    species: 'Bird',
    imageUrl: 'https://loremflickr.com/1200/800/budgie?lock=203'
  },
  {
    name: 'Lovebird',
    breed: 'Lovebird',
    lifespan: '10-15 years',
    color: 'Peach and green',
    traits: ['Affectionate', 'Lively', 'Intelligent'],
    comment: 'Energetic little bird with a very affectionate personality.',
    age: 2,
    gender: 'Male',
    status: 'Pending',
    species: 'Bird',
    imageUrl: 'https://loremflickr.com/1200/800/lovebird?lock=204'
  },
  {
    name: 'Canary',
    breed: 'Canary',
    lifespan: '10-15 years',
    color: 'Bright yellow',
    traits: ['Cheerful', 'Vocal', 'Calm'],
    comment: 'A cheerful singer bird that brings life to any home.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Bird',
    imageUrl: 'https://loremflickr.com/1200/800/canary-bird?lock=205'
  },
  {
    name: 'Goldfish',
    breed: 'Fantail Goldfish',
    lifespan: '10-15 years',
    color: 'Orange and white',
    traits: ['Calm', 'Graceful', 'Friendly'],
    comment: 'A cute and soothing aquarium pet ideal for beginners.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Fish',
    imageUrl: 'https://loremflickr.com/1200/800/goldfish?lock=211'
  },
  {
    name: 'Betta Fish',
    breed: 'Betta',
    lifespan: '2-5 years',
    color: 'Blue and red',
    traits: ['Elegant', 'Active', 'Curious'],
    comment: 'Colorful and striking fish with graceful flowing fins.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Fish',
    imageUrl: 'https://loremflickr.com/1200/800/betta-fish?lock=212'
  },
  {
    name: 'Guppy',
    breed: 'Fancy Guppy',
    lifespan: '2-3 years',
    color: 'Multicolor',
    traits: ['Playful', 'Active', 'Hardy'],
    comment: 'Tiny, vibrant fish that adds movement and color to tanks.',
    age: 1,
    gender: 'Female',
    status: 'Available',
    species: 'Fish',
    imageUrl: 'https://loremflickr.com/1200/800/guppy-fish?lock=213'
  },
  {
    name: 'Angelfish',
    breed: 'Freshwater Angelfish',
    lifespan: '8-12 years',
    color: 'Silver and black',
    traits: ['Graceful', 'Smart', 'Calm'],
    comment: 'Elegant fish with a peaceful nature and unique shape.',
    age: 2,
    gender: 'Female',
    status: 'Pending',
    species: 'Fish',
    imageUrl: 'https://loremflickr.com/1200/800/angelfish?lock=214'
  },
  {
    name: 'Clownfish',
    breed: 'Ocellaris Clownfish',
    lifespan: '6-10 years',
    color: 'Orange, white, black',
    traits: ['Active', 'Curious', 'Hardy'],
    comment: 'A cute and iconic fish with lively behavior.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Fish',
    imageUrl: 'https://loremflickr.com/1200/800/clownfish?lock=215'
  },
  {
    name: 'Leopard Gecko',
    breed: 'Leopard Gecko',
    lifespan: '10-20 years',
    color: 'Yellow with black spots',
    traits: ['Docile', 'Cute', 'Easygoing'],
    comment: 'A beginner-friendly reptile with an adorable smile-like face.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Reptile',
    imageUrl: 'https://loremflickr.com/1200/800/leopard-gecko?lock=221'
  },
  {
    name: 'Bearded Dragon',
    breed: 'Bearded Dragon',
    lifespan: '8-12 years',
    color: 'Tan and orange',
    traits: ['Calm', 'Observant', 'Friendly'],
    comment: 'A calm reptile that can be gentle and interactive with owners.',
    age: 3,
    gender: 'Male',
    status: 'Available',
    species: 'Reptile',
    imageUrl: 'https://loremflickr.com/1200/800/bearded-dragon?lock=222'
  },
  {
    name: 'Corn Snake',
    breed: 'Corn Snake',
    lifespan: '12-18 years',
    color: 'Orange and red pattern',
    traits: ['Gentle', 'Curious', 'Active'],
    comment: 'A beautiful, non-venomous snake known for calm temperament.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Reptile',
    imageUrl: 'https://loremflickr.com/1200/800/corn-snake?lock=223'
  },
  {
    name: 'Red-Eared Slider',
    breed: 'Red-Eared Slider Turtle',
    lifespan: '20-30 years',
    color: 'Green with red markings',
    traits: ['Curious', 'Hardy', 'Peaceful'],
    comment: 'A cute aquatic turtle that enjoys basking and swimming.',
    age: 4,
    gender: 'Male',
    status: 'Pending',
    species: 'Reptile',
    imageUrl: 'https://loremflickr.com/1200/800/red-eared-slider?lock=224'
  },
  {
    name: 'Crested Gecko',
    breed: 'Crested Gecko',
    lifespan: '15-20 years',
    color: 'Cream and brown',
    traits: ['Gentle', 'Quiet', 'Cute'],
    comment: 'A tiny and charming reptile with a unique crest and bright eyes.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Reptile',
    imageUrl: 'https://loremflickr.com/1200/800/crested-gecko?lock=225'
  },
  {
    name: 'Holland Lop',
    breed: 'Holland Lop Rabbit',
    lifespan: '7-10 years',
    color: 'White and brown',
    traits: ['Gentle', 'Playful', 'Sweet'],
    comment: 'A fluffy and adorable rabbit with calm, cuddly behavior.',
    age: 1,
    gender: 'Female',
    status: 'Available',
    species: 'Rabbit',
    imageUrl: 'https://loremflickr.com/1200/800/holland-lop-rabbit?lock=231'
  },
  {
    name: 'Guinea Pig',
    breed: 'Abyssinian Guinea Pig',
    lifespan: '5-7 years',
    color: 'Brown and white',
    traits: ['Friendly', 'Vocal', 'Social'],
    comment: 'A cuddly and social small pet that loves company.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Guinea Pig',
    imageUrl: 'https://loremflickr.com/1200/800/guinea-pig?lock=232'
  },
  {
    name: 'Syrian Hamster',
    breed: 'Syrian Hamster',
    lifespan: '2-3 years',
    color: 'Golden and white',
    traits: ['Curious', 'Cute', 'Active'],
    comment: 'A tiny, curious pet with playful and charming behavior.',
    age: 1,
    gender: 'Female',
    status: 'Available',
    species: 'Hamster',
    imageUrl: 'https://loremflickr.com/1200/800/syrian-hamster?lock=233'
  },
  {
    name: 'Chinchilla',
    breed: 'Long-tailed Chinchilla',
    lifespan: '10-15 years',
    color: 'Gray and white',
    traits: ['Soft', 'Smart', 'Agile'],
    comment: 'A super fluffy and intelligent pet with a playful personality.',
    age: 2,
    gender: 'Male',
    status: 'Pending',
    species: 'Chinchilla',
    imageUrl: 'https://loremflickr.com/1200/800/chinchilla?lock=234'
  },
  {
    name: 'Ferret',
    breed: 'Domestic Ferret',
    lifespan: '6-10 years',
    color: 'Cream and sable',
    traits: ['Intelligent', 'Playful', 'Mischievous'],
    comment: 'A very smart and energetic small pet that loves exploring.',
    age: 2,
    gender: 'Female',
    status: 'Available',
    species: 'Ferret',
    imageUrl: 'https://loremflickr.com/1200/800/ferret?lock=235'
  },
  {
    name: 'Hedgehog',
    breed: 'African Pygmy Hedgehog',
    lifespan: '4-6 years',
    color: 'Brown and white',
    traits: ['Curious', 'Gentle', 'Calm'],
    comment: 'A tiny spiky cutie that is gentle and adorable once comfortable.',
    age: 1,
    gender: 'Male',
    status: 'Available',
    species: 'Hedgehog',
    imageUrl: 'https://loremflickr.com/1200/800/hedgehog?lock=241'
  },
  {
    name: 'Sugar Glider',
    breed: 'Sugar Glider',
    lifespan: '10-12 years',
    color: 'Gray with black stripe',
    traits: ['Social', 'Active', 'Smart'],
    comment: 'A charming gliding pet that thrives in social environments.',
    age: 1,
    gender: 'Female',
    status: 'Available',
    species: 'Sugar Glider',
    imageUrl: 'https://loremflickr.com/1200/800/sugar-glider?lock=242'
  },
  {
    name: 'Fennec Fox',
    breed: 'Fennec Fox',
    lifespan: '10-14 years',
    color: 'Cream',
    traits: ['Intelligent', 'Energetic', 'Alert'],
    comment: 'An adorable desert fox with huge ears and playful behavior.',
    age: 2,
    gender: 'Male',
    status: 'Pending',
    species: 'Fennec Fox',
    imageUrl: 'https://loremflickr.com/1200/800/fennec-fox?lock=243'
  },
  {
    name: 'Mini Pig',
    breed: 'Miniature Pig',
    lifespan: '12-20 years',
    color: 'Pink and black',
    traits: ['Smart', 'Friendly', 'Curious'],
    comment: 'Very intelligent and affectionate pet with lots of personality.',
    age: 3,
    gender: 'Female',
    status: 'Available',
    species: 'Mini Pig',
    imageUrl: 'https://loremflickr.com/1200/800/mini-pig?lock=244'
  },
  {
    name: 'Alpaca',
    breed: 'Huacaya Alpaca',
    lifespan: '15-20 years',
    color: 'White and cream',
    traits: ['Gentle', 'Calm', 'Social'],
    comment: 'A fluffy and calm companion animal with a sweet temperament.',
    age: 4,
    gender: 'Female',
    status: 'Available',
    species: 'Alpaca',
    imageUrl: 'https://loremflickr.com/1200/800/alpaca?lock=245'
  }
] as const;

const locations = [
  { state: 'Karnataka', city: 'Bengaluru' },
  { state: 'Maharashtra', city: 'Mumbai' },
  { state: 'Tamil Nadu', city: 'Chennai' },
  { state: 'Telangana', city: 'Hyderabad' },
  { state: 'Kerala', city: 'Kochi' },
  { state: 'Goa', city: 'Panaji' },
  { state: 'Delhi', city: 'New Delhi' },
  { state: 'West Bengal', city: 'Kolkata' },
  { state: 'Gujarat', city: 'Ahmedabad' },
  { state: 'Rajasthan', city: 'Jaipur' },
  { state: 'Punjab', city: 'Chandigarh' },
  { state: 'Uttar Pradesh', city: 'Lucknow' },
  { state: 'Madhya Pradesh', city: 'Bhopal' },
  { state: 'Odisha', city: 'Bhubaneswar' },
  { state: 'Assam', city: 'Guwahati' },
  { state: 'Bihar', city: 'Patna' },
  { state: 'Andhra Pradesh', city: 'Visakhapatnam' },
  { state: 'Himachal Pradesh', city: 'Shimla' },
  { state: 'Jammu and Kashmir', city: 'Srinagar' },
  { state: 'Chhattisgarh', city: 'Raipur' },
  { state: 'Jharkhand', city: 'Ranchi' },
  { state: 'Haryana', city: 'Gurugram' },
  { state: 'Uttarakhand', city: 'Dehradun' },
  { state: 'Manipur', city: 'Imphal' }
] as const;

function toPetType(species: string): 'Dog' | 'Cat' | 'Small Pet' | 'Bird' | 'Fish' | 'Reptile' | 'Other' {
  const value = species.trim().toLowerCase();
  if (value === 'dog') return 'Dog';
  if (value === 'cat') return 'Cat';
  if (value === 'bird') return 'Bird';
  if (value === 'fish') return 'Fish';
  if (value === 'reptile') return 'Reptile';
  if (['rabbit', 'guinea pig', 'hamster', 'chinchilla', 'ferret', 'gerbil'].includes(value)) return 'Small Pet';
  return 'Other';
}

async function main() {
  await prisma.$connect();

  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.donation.deleteMany(),
    prisma.adoptionRequest.deleteMany(),
    prisma.meeting.deleteMany(),
    prisma.volunteerShift.deleteMany(),
    prisma.fosterPlacement.deleteMany(),
    prisma.healthRecord.deleteMany(),
    prisma.pet.deleteMany(),
    prisma.user.deleteMany()
  ]);

  const passwordHash = await bcrypt.hash('Test@1234', 12);

  const createdUsers = await Promise.all(
    users.map((u) =>
      prisma.user.create({
        data: {
          ...u,
          passwordHash
        }
      })
    )
  );

  const createdPets = await Promise.all(
    pets.map((p, idx) =>
      prisma.pet.create({
        data: {
          name: p.name,
          breed: p.breed,
          lifespan: p.lifespan,
          color: p.color,
          traits: [...p.traits],
          comment: p.comment,
          age: p.age,
          gender: p.gender,
          status: p.status,
          species: p.species,
          petType: toPetType(p.species),
          state: locations[idx % locations.length]?.state ?? 'Karnataka',
          city: locations[idx % locations.length]?.city ?? 'Bengaluru',
          images: [p.imageUrl]
        }
      })
    )
  );

  await prisma.healthRecord.createMany({
    data: createdPets.map((pet) => ({
      petId: pet.id,
      vaccinations: pet.petType === 'Dog' ? ['Rabies', 'DHPPi'] : ['Rabies'],
      treatments: pet.status === 'UnderTreatment' ? ['Joint support medication'] : [],
      lastCheckupDate: new Date()
    }))
  });

  const volunteer = createdUsers.find((u) => u.role === 'volunteer');
  if (volunteer) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    await prisma.volunteerShift.create({
      data: {
        userId: volunteer.id,
        date: tomorrow,
        shift: 'Morning',
        taskDescription: 'Kennel cleaning and feeding',
        tasks: ['Kennel cleaning', 'Feeding'],
        hours: 0
      }
    });
  }

  // eslint-disable-next-line no-console
  console.log('Seed complete. Sample logins:');
  // eslint-disable-next-line no-console
  console.table([
    { role: 'Admin', email: 'admin@shelter.com', password: 'Test@1234' },
    { role: 'Staff', email: 'staff@shelter.com', password: 'Test@1234' },
    { role: 'Adopter', email: 'adopter@test.com', password: 'Test@1234' },
    { role: 'Volunteer', email: 'volunteer@test.com', password: 'Test@1234' },
    { role: 'Vet', email: 'vet@shelter.com', password: 'Test@1234' }
  ]);

  await prisma.$disconnect();
}

main().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});

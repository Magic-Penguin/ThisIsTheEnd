// Content and constants: the pillars, questions, challenges and themes. No logic and no state.

export const PILLARS=[['social','Social confidence'],['discipline','Discipline'],['independence','Independence'],['open','Open-mindedness'],['adapt','Adaptability']];
export const PNAME=Object.fromEntries(PILLARS);
export const CAT={social:'Social',physical:'Physical',personal:'Personal',creative:'Creative',exploration:'Exploration'};
// questionnaire: five "where are you now" questions for each path (answers 0 to 4), then three about how you want to grow
export const QS={
challenger:[
['social','Starting a conversation with someone you don’t know',['I avoid it. Even saying hi feels like a lot.','I can say hi or ask a quick question, but not more.','I’ll chat if there’s a reason, like a shared class or a long line.','I can start conversations fairly easily.','It comes naturally, even with a group.']],
['discipline','Finishing something you’ve been putting off',['I put things off until the last minute, or never do them.','I start things but often don’t finish.','I get there in the end, but it takes a lot of pushing.','I usually follow through.','I do the hard thing first, almost every time.']],
['independence','Making your own decisions and speaking up for what you need',['I let others decide, or I stay quiet.','I speak up about small things only.','I can say what I want, but it makes me uneasy.','I usually say what I need.','I decide and speak up without much worry.']],
['open','Hearing feedback or views that challenge yours',['It stings, and I get defensive fast.','I listen, but it stays with me for a long time.','I can take it when it’s said kindly.','I’m usually curious about other views.','I look for people who will challenge me.']],
['adapt','Plans changing at the last minute',['It throws off my whole day.','I get stressed, but I cope.','I adjust, though I’d rather have notice.','I usually roll with it.','I enjoy the surprise.']]],
explorer:[
['social','Joining a group or activity where you don’t know the people or the rules',['I wouldn’t go.','Only if a friend came with me.','I’d go if I’d checked what it involved first.','I’d go and figure it out as I went.','I seek them out and enjoy being the new person.']],
['discipline','Sticking with learning something unfamiliar',['I quit as soon as it gets confusing.','I try, but I drop it within a day or two.','I stay with it if it stays interesting.','I push through the confusing part.','I keep going until I’ve got it.']],
['independence','Going somewhere new on your own',['I wouldn’t go.','Only somewhere short and fairly familiar.','I would, if I’d looked it up first.','I do it now and then.','I love it. Exploring solo is my thing.']],
['open','Trying foods, activities or ideas that are new to you',['I stick with what I know.','Only if someone nudges me.','Now and then.','Most weeks.','I’m always hunting for the next new thing.']],
['adapt','Being somewhere unfamiliar where you don’t know what to do or what happens next',['It makes me anxious, and I’d want to leave early.','I’d need someone to guide me.','I’d manage, but I’d watch what others do first.','I’d look around and figure it out.','That’s the fun part.']]]};
export const FOCUS_DESC={challenger:['Talking to people','Following through','Speaking up and deciding','Hearing other views','Handling change'],explorer:['Joining new groups','Sticking with new things','Going places alone','Trying new things','Unfamiliar situations']};
export const PACES=[['Gently','Small steps first, and more practice before each level up.'],['Steadily','A real stretch that I can handle.'],['Boldly','Full challenges, fewer warm-ups, and a quicker move up.']];
export const TIMES=['Up to 15 minutes','Up to 30 minutes','Up to an hour','An hour or more'];
export const NSTEPS=8;
export const COMFORT=['Not at all','A little','Somewhat','Very','Totally'];
export const MOODS=['Dreading it','Nervous','Okay','Good','Fired up'];
// [id, pillar, category, level, full challenge, small step, time]
export const CH=[
['s1','social','social',1,'Ask a stranger for a recommendation|At a coffee shop, bookstore or park, ask someone you don’t know what they’d recommend, and why. Then actually try it.','Ask a server or barista what they’d order|Next time you buy food or a drink, ask what they’d pick. One question is enough.','15 min'],
['s2','social','social',1,'Give a stranger a specific compliment|Skip “nice shirt.” Say exactly what you like and why.','Say hi to someone you usually walk past|A neighbor, a classmate, a coworker. Just “hey, how’s it going?”','5 min'],
['s3','social','social',2,'Start a conversation with someone new|In class, at work, at the gym — someone you’ve never really talked to. Keep it going for a few minutes.','Ask someone you don’t know well one question about their day|Ask it, then actually listen to the answer.','10 min'],
['s4','social','personal',2,'Share an honest opinion in a group|When the conversation turns to something you have a view on, say it out loud instead of staying quiet.','Politely disagree with someone once today|Try “I actually see it differently…” and add one sentence of why.','—'],
['s5','social','social',3,'Introduce yourself at a club, event or meetup|Walk up, say your name, ask theirs. Stay for the conversation.','Introduce yourself in an online community you like|Post a real intro in a group, server or forum you’ve only read so far.','30 min'],
['s6','social','personal',3,'Make the phone call you’ve been avoiding|Call a business, a relative, anyone — instead of texting or emailing.','Call someone instead of texting them|Next time you’d send a text, call that person instead. Keep it short.','10 min'],
['d1','discipline','personal',1,'Finish one task you’ve been putting off|Pick the thing that keeps nagging you and get it done today.','Spend 10 focused minutes on a task you’ve been avoiding|Set a timer. You can stop when it rings.','30 min'],
['d2','discipline','physical',1,'Wake up 30 minutes early and use it on purpose|Read, stretch, plan, walk — anything but scrolling.','Get up on your first alarm|No snooze. Put your feet on the floor right away.','30 min'],
['d3','discipline','physical',2,'Do a 20-minute workout, phone in another room|Any workout counts. No phone breaks.','Do 20 squats or push-ups spread through the day|Four sets of five, whenever you remember.','20 min'],
['d4','discipline','personal',2,'Go the whole evening without social media|From dinner to bed, no feeds.','Go one evening hour without social media|Pick the hour before bed and leave the feeds closed.','Evening'],
['d5','discipline','personal',3,'Plan tomorrow tonight, then follow the plan|Write the plan down. Tomorrow, stick to it.','Write down 3 things you’ll do tomorrow|Just three. Tomorrow, check them off.','10 min'],
['d6','discipline','physical',3,'Go for a run or long walk at sunrise|Set the alarm and watch the day start. Stick to a well-lit, familiar route and tell someone.','Take a 15-minute walk with no headphones|Just you and whatever’s around.','45 min'],
['i1','independence','exploration',1,'Eat a meal alone at a café or restaurant|Sit down, order, eat. No phone as a shield.','Grab a coffee or snack somewhere by yourself|Staying a few minutes is fine. Just go alone.','45 min'],
['i2','independence','personal',1,'Make a decision today without asking anyone|What to eat, what to wear, what to do — your call, nobody else’s.','Pick your next meal without asking anyone|Decide quickly and stick with it.','—'],
['i3','independence','personal',2,'Cook a full meal you’ve never made|Pick a recipe, get the ingredients, make it start to finish.','Learn to make one simple dish|Eggs, pasta or a sandwich: pick something you can’t make well yet.','1 hr'],
['i4','independence','exploration',2,'Go to a movie, museum or event alone|Pick something you’d normally wait for a friend to do.','Take a solo walk somewhere new for 15 minutes|A park, a street or a neighborhood you haven’t explored.','2 hr'],
['i5','independence','personal',3,'Handle something you’d normally ask someone else to do|Fix it, book it, figure it out yourself.','Look up the first step of something you usually hand off|Pick a task you normally ask someone else to do, then do just that first step.','1 hr'],
['o1','open','creative',1,'Listen to a full album in a genre you never play|Start to finish. Notice what you actually like.','Listen to 3 songs from a genre you always skip|Give each song a full listen.','45 min'],
['o2','open','exploration',1,'Order something you’ve never tried|At your next meal out, pick the thing you’d never normally pick.','Try one food you think you don’t like|Take one real bite. You might be wrong.','—'],
['o3','open','social',2,'Ask someone with a different view to explain it|Your only job is to listen and understand. No arguing.','Read one article from a viewpoint you disagree with|Read it all the way to the end.','20 min'],
['o4','open','creative',2,'Try a hobby you’ve never considered|Drawing, poetry, dancing, pottery — give it a real 30 minutes.','Spend 15 minutes sketching or writing anything|It doesn’t have to be good. Just make something.','30 min'],
['o5','open','exploration',3,'Go to a class, club or meetup you’d never pick|Something outside your usual interests. Stay the whole time.','Find one local event outside your interests and save it|Look it up and put it in your calendar.','2 hr'],
['o6','open','exploration',3,'Spend an afternoon somewhere you’ve never been|A town, a neighborhood, a trail. Tell someone where you’re going.','Spend 15 minutes in a part of town you’ve never explored|Walk around and go into one place.','Half day'],
['a1','adapt','exploration',1,'Take a completely different route somewhere you go often|School, work, the store — change the whole way.','Walk a different way for part of your day|Even one new street counts.','—'],
['a2','adapt','personal',1,'Say yes to the next reasonable invitation|Unless it’s unsafe or a real conflict — just go.','Let someone else choose what you do for 15 minutes|Go along with their choice without changing anything.','—'],
['a3','adapt','exploration',2,'Go somewhere new with no plan|Pick turns at random in a busy, familiar-enough area, and keep your phone charged.','Visit a store or street you’ve never been to|Go in and look around.','1 hr'],
['a4','adapt','physical',2,'Try a sport or activity you’ve never done|Climbing, a pickup game, a dance class — anything new to your body.','Try a new kind of exercise for 10 minutes|Yoga, jump rope or a new workout video.','1 hr'],
['a5','adapt','creative',3,'Make something using only what you have at home|A meal, a gift, a piece of art — no buying anything.','Rearrange one corner of your room|Move things around and live with it for a day.','1 hr'],
['s7','social','social',1,'Ask {person} how their week is going|Ask, then ask one follow-up about what they say.','Make eye contact and say hello to {person}|A smile and a hello is the whole task.','5 min'],
['s8','social','social',1,'Ask someone for directions or the time {place}|Even if you could look it up. Thank them properly.','Thank someone by name today|Read their name tag, or ask, then use their name as you thank them.','5 min'],
['s9','social','social',2,'Learn one new thing about {person}|Ask about something they care about and let them talk.','Comment on something you share with {person}|The weather, the line, the class. One sentence is enough.','10 min'],
['s10','social','social',2,'Invite someone to join you for {activity}|Ask directly. A “no” still counts as done.','Text someone a casual idea for something to do|Float it with no pressure, like “Want to grab coffee sometime?”','15 min'],
['s11','social','personal',3,'Tell someone what you honestly appreciate about them|Face to face or on a call. Be specific.','Send someone a specific thank-you message|Say what they did and why it mattered to you.','10 min'],
['s12','social','social',3,'Ask a question in front of a group|In class, a meeting or an event. Raise your hand early.','Add one comment to a group conversation|Say one thing you would normally keep to yourself.','—'],
['d7','discipline','personal',1,'Do the chore you’ve been dreading|Pick the one you keep avoiding and finish it today.','Spend 5 minutes on a chore you’ve been avoiding|Set a timer, start the chore, and stop when it rings.','20 min'],
['d8','discipline','personal',1,'Work for 30 minutes with your phone in another room|One task only until the timer ends.','Work for 5 minutes with your phone face down|Pick one task and don’t check the phone until time is up.','30 min'],
['d9','discipline','physical',2,'Finish your shower with 30 seconds of cool water|Cool, not painful. Skip it if you have a health reason to.','Finish your shower with 10 seconds of cooler water|Only a little cooler is fine. Skip it if you have a health reason to.','5 min'],
['d10','discipline','personal',2,'Do your hardest task first today|Nothing else until it’s started and moving.','Name your hardest task and do its first step|Open the file, find the number or lay out the tools.','45 min'],
['d11','discipline','personal',3,'Go the whole day without your most distracting app|Move it off your home screen first.','Stay off your most distracting app until noon|Check the clock, not the feed.','All day'],
['d12','discipline','personal',3,'Practice a skill you’re bad at for 30 minutes|Stay with it when it gets frustrating.','Practice a skill you’re bad at for 5 minutes|Pick one skill. Bad attempts count.','30 min'],
['i6','independence','exploration',1,'Take yourself to {spot}|Go alone, in daylight, and stay long enough to look around.','Sit alone outside for 10 minutes|No headphones, no scrolling.','45 min'],
['i7','independence','personal',1,'Ask for what you need yourself|At a counter, on the phone or by email, without someone doing it for you.','Order or pay for something yourself|Do the talking at the counter or checkout.','10 min'],
['i8','independence','personal',2,'Sort out one appointment, bill or form yourself|Start to finish. Look up what you don’t know.','List the steps for one grown-up task|Pick an appointment, bill or form, write down the steps, then do step one.','30 min'],
['i9','independence','exploration',2,'Plan and take a solo outing to {spot}|Choose the time and route yourself, and tell someone your plan.','Plan a solo outing for this week|Pick the place, day and time.','2 hr'],
['i10','independence','exploration',3,'Spend half a day out on your own|Make every call yourself. Tell someone where you’ll be.','Spend 15 minutes out on your own|Choose where to go as you go.','Half day'],
['o7','open','creative',1,'Watch something you’d normally skip|A documentary, a foreign film, a topic you wrote off.','Watch 10 minutes of something you’d normally skip|Notice one thing you didn’t expect.','1 hr'],
['o8','open','social',1,'Ask {person} what they’re into lately|Then look it up or try a bit of it.','Ask someone for a song recommendation|Listen to the whole song.','15 min'],
['o9','open','social',2,'Ask someone to teach you something they enjoy|Be a beginner on purpose.','Ask someone why they like their hobby|Listen to the answer.','30 min'],
['o10','open','creative',2,'Make something in a style you don’t like|Draw, write or cook it, and find one thing that works.','Name three good things about something you dislike|Be honest about each one.','30 min'],
['o11','open','personal',3,'Argue the other side of an opinion you hold|Write the strongest case against yourself.','Write down one belief you could be wrong about|Add what would change your mind.','20 min'],
['o12','open','exploration',3,'Go to a cultural event or place that’s new to you|Go respectfully and learn how things are done there.','Learn about a tradition you know little about|Read or watch for 10 minutes.','2 hr'],
['a6','adapt','personal',1,'Do your usual routine in a different order|Notice where it feels off and keep going.','Swap one habit for a different one today|A new drink, seat or playlist.','—'],
['a7','adapt','exploration',1,'Let a coin flip decide your next free hour|Heads goes out, tails tries something new at home.','Let a coin flip pick your next snack or drink|Accept the result.','1 hr'],
['a8','adapt','social',2,'Let someone else plan an activity and go along|No edits, no backup plan.','Ask someone to choose an activity for you|Go with whatever they pick.','2 hr'],
['a9','adapt','creative',2,'Finish a creative task in only 15 minutes|Whatever you have when time is up is done.','Make something creative in 5 minutes|No restarting.','15 min'],
['a10','adapt','exploration',3,'Get to a familiar place a completely new way|Different bus, path or mode. Keep it safe and allow extra time.','Change one part of your usual trip|Take one new turn or stop.','1 hr'],
['a11','adapt','personal',3,'Drop one plan today and do something unplanned|Pick a plan that won’t let anyone down.','Leave 15 minutes unplanned and see what you do|Decide only when the time starts.','—'],
['x2','social','social',1,'Ask a vendor or shop owner about something you’ve never seen|Let them explain what it is and how it’s used.','Ask what one unfamiliar item is|In a shop or market, point at something you don’t know and ask. Listen to the answer.','10 min'],
['x3','social','social',1,'Ask someone to teach you how to say hello in their language|Then use it with them.','Learn how to say thank you in a new language|Say it out loud three times, then use it if you can.','10 min'],
['x4','social','social',2,'Ask someone how they got into their job or hobby|Follow the story wherever it goes.','Ask someone where they grew up|Follow up by asking what it was like there.','15 min'],
['x5','social','social',2,'Join a group activity you know nothing about|Tell them you’re new and ask how it works.','Find one beginner-friendly group near you|Save the date of its next meeting.','1 hr'],
['x6','social','social',2,'Ask a local for their favorite hidden spot|Then go there this week.','Ask a local for their favorite place to eat|Write it down to try.','15 min'],
['x7','social','social',3,'Go to a public community event and meet two new people|Ask each what brought them there.','Say hello to one new person in a public place|Keep it friendly and brief.','2 hr'],
['x8','social','social',3,'Volunteer somewhere you’ve never been|Sign up through a real organization and talk to the others.','Look up one volunteer role and message the organizer|Ask what a first shift is like.','Half day'],
['x9','social','social',3,'Take a beginner class and partner with a stranger|Dance, cooking, language: anything with other people.','Sign up for, or save the date of, a beginner class|Pick one you’ve never tried.','2 hr'],
['x10','discipline','personal',1,'Learn 10 words in a new language|Write them down and test yourself tonight.','Learn 3 words in a new language|Use one of them today.','15 min'],
['x11','discipline','exploration',1,'Walk for 25 minutes and note five things you’ve never noticed|No headphones.','Notice one new thing on your usual route|Stop and really look at it.','25 min'],
['x12','discipline','creative',1,'Follow a beginner tutorial for a new craft to the end|No quitting halfway.','Watch a beginner craft tutorial and try the first step|Just the first one.','30 min'],
['x13','discipline','creative',2,'Practice something brand new for 30 minutes|Stick with one thing the whole time.','Try something brand new for 5 minutes|Pick one thing and set a timer.','30 min'],
['x14','discipline','exploration',2,'Get up early to see a part of your area at a quiet hour|Go somewhere public and safe.','Step outside first thing and look around|Stay for 5 minutes and notice your area at a quiet hour.','45 min'],
['x15','discipline','personal',2,'Research a topic you know nothing about and explain it to someone|Keep going until you can say it simply.','Read about an unfamiliar topic for 10 minutes|Write down one fact you learned.','45 min'],
['x16','discipline','creative',3,'Start a mini project in an unfamiliar skill|Set it up and make your first attempt today.','Choose a new skill and set up your first session|Gather what you need and pick a time to practice.','1 hr'],
['x17','discipline','exploration',3,'Plan a route you’ve never taken and finish all of it|Choose a safe, public route and check it first.','Map a new route for this week|Choose a safe, public route and pick a day to do it.','2 hr'],
['x18','independence','exploration',1,'Ride or walk one stop further than usual and explore|Stay in busy, safe areas and head back when you’ve seen something new.','Walk one block past where you normally turn|Look around, then head back.','30 min'],
['x19','independence','creative',1,'Pick a recipe from a country you know little about|Choose it yourself and make a shopping list.','Choose one new snack on your own|Pick something you can’t already describe.','30 min'],
['x20','independence','exploration',3,'Plan a solo day trip to a town you’ve never visited|Book or map it yourself and tell someone your plan.','Research one town you could visit|Find out how you would get there.','Half day'],
['x21','independence','exploration',3,'Spend an evening at an unfamiliar venue on your own|A talk, show or night market. Tell someone where you’ll be.','Find an event you could attend alone|Check the time and cost.','2 hr'],
['x22','open','creative',2,'Cook or taste a dish from an unfamiliar cuisine|Learn what goes in it first.','Taste one unfamiliar ingredient|Check for allergies first, then try a small amount.','1 hr'],
['x25','adapt','exploration',3,'Spend two hours somewhere new with no map open|Stay in busy, familiar-enough areas and keep your phone charged.','Find your way for 10 minutes without a map|Check your phone only if you need to.','2 hr'],
['x26','adapt','creative',3,'Make something with a material you’ve never used|Work out how as you go.','Handle a new tool or material for 10 minutes|Just see what it does.','1 hr'],
['c1','independence','personal',2,'Say no to something you don’t want to do|Be kind and clear. No long excuse.','Say one preference out loud|Try “I’d rather…” when someone asks what you want.','—'],
['c2','independence','personal',2,'Return, exchange or question something yourself|Do the talking. Stay polite.','Ask a staff member for help|Walk up and ask one clear question.','15 min'],
['c3','independence','personal',3,'Make a decision you’ve been postponing and act on it|Choose, then take the first real step.','Write down a decision you’ve been postponing, with a deadline|Two lines is enough.','30 min'],
['c4','open','personal',1,'Ask for honest feedback on one thing you do|Listen without defending yourself.','Ask someone one thing you could do better|Whatever they say, just thank them.','10 min'],
['c5','open','personal',1,'Admit you don’t know something|Say it out loud and ask the other person to explain.','Ask one question you think sounds basic|Ask it out loud instead of staying quiet.','—'],
['c6','open','personal',1,'Admit one thing you were wrong about|Tell the person it involved.','Write down one recent mistake|Add what you learned from it.','10 min'],
['c7','open','social',2,'Let someone disagree with you without arguing back|Ask one question to understand their point.','Pause before replying in a disagreement|Count to five before you answer.','15 min'],
['c8','open','personal',3,'Apologize to someone you owe an apology|Keep it simple, with no excuses. Skip it if contact isn’t safe.','Write a draft apology to someone you owe one|You can decide later whether to send it.','15 min'],
['c9','open','creative',3,'Share something you made and ask what people think|A drawing, writing, a recipe.','Show one person something you made|Show it without apologizing for it first.','20 min'],
['c10','adapt','personal',1,'Start something before you feel ready|Pick one thing and begin within five minutes.','Start one thing without rehearsing it first|Just begin.','5 min'],
['c11','adapt','social',2,'Step in when plans change and suggest a new one|Be the one who offers the backup.','Accept a change of plans without complaining|Say “sure, let’s do that.”','—'],
['c12','adapt','personal',3,'Take on a task you haven’t prepared for|Volunteer for something small and figure it out.','Offer to help with something unfamiliar|Say you’ll learn as you go.','1 hr'],
['d13','discipline','physical',2,'Work out where other people can see you|A park, a gym floor or your front yard. Keep going even if you feel watched.','Do 10 squats or stretches outside|Do them somewhere the street or yard can see you.','15 min'],
['d14','discipline','physical',3,'Do the workout you keep skipping, properly|Push until it’s hard but safe, for 20 minutes. Stop if anything hurts.','Do the first 5 minutes of a workout you keep skipping|Just get started. You can stop after 5, or sooner if anything hurts.','20 min'],
['d16','discipline','personal',2,'Sit in silence for 10 minutes with no phone|No music, no scrolling. Notice what comes up.','Sit for 3 minutes with nothing in your hands|No phone. Just breathe and notice what comes up.','10 min'],
['s13','social','personal',2,'Ask for something you might hear “no” to|A discount, a favor, a seat swap. Hearing “no” is part of the point.','Ask for one small extra when you’re out|Extra sauce, a different table or a quick favor. A “no” is fine.','10 min'],
['s14','social','social',3,'Say a few words to a group|Introduce yourself, give a toast or share an update. Under a minute is fine.','Say a few words out loud to one person|Pick something you’d say to a group, like an intro or a toast, and say it to one person.','15 min'],
['s15','social','personal',2,'Tell someone how you actually feel about something|A real answer, not “I’m fine.” Choose someone you trust.','Answer “how are you?” honestly once|When someone asks, say how you really feel. Skip it if the moment doesn’t feel right.','—'],
['s16','social','personal',3,'Start a conversation about something that matters to you|Not small talk. Say what you care about and why.','Tell someone you trust one thing you care about|One sentence is enough.','15 min'],
['s17','social','social',1,'Smile and say hi to three people|Walking past counts. Skip anyone who seems uneasy.','Smile at one person you pass|A smile as you walk by is the whole task.','5 min'],
['i12','independence','personal',2,'Ask for help with something you’d normally struggle through alone|Say it plainly: “Could you help me with…?”','Ask for help with one small thing|A reach, directions or a quick question.','10 min'],
['i13','independence','personal',3,'Say clearly what you need where you usually stay quiet|At work, school or home. Kind and direct.','Write down one thing you need from someone|Note who to tell and when you’ll say it.','15 min'],
['a12','adapt','social',3,'Volunteer to take the lead when no one else will|A task, a plan or a conversation. Take the first step.','Offer to take one small piece of a group task|Pick just one piece.','30 min'],
['a13','adapt','personal',3,'Say yes to a scary-but-safe opportunity|A role, an invite or a chance you’d usually turn down. Skip anything unsafe.','Ask what a scary-but-safe opportunity would involve|Pick one you’d usually turn down and ask for the details before deciding.','—'],
['x27','independence','exploration',2,'Eat on your own in a neighborhood you don’t know|Order something you can’t quite pronounce.','Look up one place to eat in an unfamiliar neighborhood|Check the hours and how to get there.','1 hr'],
['x28','independence','creative',2,'Teach yourself something new using only free resources|Pick it, find a beginner guide, finish the first lesson.','Pick one thing to teach yourself|Find a beginner guide for it.','45 min'],
['x29','discipline','personal',3,'Spend a full hour learning something unfamiliar|Phone away, notes out. Stay with it when it gets confusing.','Spend 15 focused minutes learning something unfamiliar|Keep your phone in another room.','1 hr'],
['x30','open','physical',3,'Take a beginner class in a style of movement you’ve never tried|Dance, climbing, martial arts, yoga. Tell the instructor you’re new.','Watch a beginner video and try one new move|Pick a style of movement you’ve never tried.','1 hr'],
['x31','adapt','exploration',2,'Visit a trail, park or beach you’ve never been to|Go in daylight and tell someone where you’re going.','Look up one outdoor spot near you|Check how to get there.','2 hr'],
['x32','social','social',2,'Ask someone what to order and why|Pick a place serving food you don’t know well, then try their pick.','Ask a server what’s popular and order it|One question is enough.','45 min'],
['x33','open','exploration',3,'Spend a day being a tourist in your own city|Visit two places you’ve always skipped.','Look up one spot in your own city you’ve never visited|Save it to go to this week.','Half day'],
['x35','discipline','exploration',1,'Spend 10 minutes learning about a place you’ve never visited|Look at its food, history or photos and note one thing you’d want to see.','Look up one fact about a faraway place|Share it with someone.','10 min'],
['x36','social','social',1,'Ask someone about the place they’re from|What’s it like, and what should a visitor see?','Ask someone where they’d send a visitor in their hometown|One question is enough.','10 min'],
['o13','open','social',2,'Say “I’m not sure” instead of faking an answer|In a conversation, admit where your knowledge ends and ask a question.','Say “I don’t know” once today|Get curious and ask about the answer.','—'],
['a14','adapt','personal',1,'Start the thing you’re about to put off, right now|Begin within one minute of noticing the urge to wait.','Count down 5-4-3-2-1 and start one small thing|Keep going for two minutes.','5 min'],
['a15','adapt','social',1,'Sit somewhere different in a place you always sit|At class, work or a café. Say hi to whoever is next to you.','Sit in a different seat for one meeting or meal|Just notice how it feels.','—'],
['a16','adapt','personal',2,'Take the first step on something you feel unready for|Send the email, make the sign-up, show up. Ready is a feeling, not a requirement.','Name one thing you feel unready for|Write down its very first step.','15 min'],
['a17','adapt','social',2,'Speak up when a plan doesn’t suit you and suggest another|Kind and clear, with an alternative ready.','Suggest one small change to a plan|Try “Could we try… instead?”','—']
].map(c=>{const[ft,fb]=c[4].split('|'),[st,sb]=c[5].split('|');return{id:c[0],pillar:c[1],cat:c[2],level:c[3],full:{t:ft,b:fb},small:{t:st,b:sb},time:c[6]}});
// each challenge belongs to one path: Explorer = the unknown, everything else = Challenger = the uncomfortable
export const EXPLORE=new Set('i3 i6 i9 i10 o1 o2 o4 o5 o6 o7 o8 o9 o12 a1 a3 a4 a7 a10 a5 o10 a6 a9 a11'.split(' '));
CH.forEach(c=>c.path=c.id[0]==='x'||EXPLORE.has(c.id)?'explorer':'challenger');
export const minsOf=t=>{const m=/^(\d+)\s*min/.exec(t);if(m)return+m[1];const h=/^(\d+)\s*hr/.exec(t);if(h)return+h[1]*60;return t==='Half day'?240:0};
CH.forEach(c=>c.mins=minsOf(c.time));
export const NUMW={two:2,three:3,five:5,ten:10,fifteen:15,twenty:20,thirty:30};
CH.forEach(c=>{const m=/\b(\d+|two|three|five|ten|fifteen|twenty|thirty)[ -](?:focused )?minutes?\b/i.exec(c.small.t+' '+c.small.b);c.smallMins=m?(+m[1]||NUMW[m[1].toLowerCase()]):0});
export const smallTag=c=>c.smallMins?c.smallMins+' min':'A few minutes';
export const THEME={
challenger:{accent:'#3E5C76',on:'#FFFFFF',atext:'#3E5C76',tint:'#E6ECF2',head:'Today’s act of courage',go:'I’m in',focus:'Face this first: ',why:'The areas that make you most uncomfortable come up most.',coach:'The user is on the Challenger path (doing the uncomfortable): speak to the courage it took.'},
explorer:{accent:'#5E6B4E',on:'#FFFFFF',atext:'#5E6B4E',tint:'#E9EEE2',head:'Today’s step into the unknown',go:'Let’s explore',focus:'Explore here first: ',why:'The areas that feel least familiar come up most.',coach:'The user is on the Explorer path (doing the unknown): speak to curiosity and what they discovered.'}};
export const BYID=Object.fromEntries(CH.map(c=>[c.id,c]));
// the order each pillar is climbed in: easiest first. Inside a level, this list is the order challenges come up
export const ORDER='s17 s7 s8 s2 s1 s9 s3 s10 s13 s4 s15 s6 s11 s16 s12 s5 s14 d8 d7 d1 d2 d9 d16 d3 d4 d10 d13 d5 d12 d14 d11 d6 i2 i7 i1 i12 c1 c2 i8 i4 i13 c3 i5 c5 c4 c6 o13 c7 o3 o11 c9 c8 a14 c10 a15 a2 a16 a8 c11 a17 c12 a13 a12 x2 x36 x3 x32 x6 x4 x5 x7 x9 x8 x35 x10 x11 x12 x13 x15 x14 x29 x16 x17 x19 x18 i6 x28 i3 x27 i9 x21 i10 x20 o2 o8 o1 o7 x22 o10 o4 o9 o12 x33 x30 o5 o6 a6 a1 a7 a9 a3 x31 a4 a5 x26 a10 a11 x25'.split(' ');
export const RANK=Object.fromEntries(ORDER.map((id,i)=>[id,i]));
export const RUNGS={};
for(const path of ['challenger','explorer']){RUNGS[path]={};for(const [p] of PILLARS)RUNGS[path][p]=CH.filter(c=>c.path===path&&c.pillar===p).sort((a,b)=>a.level-b.level||(RANK[a.id]??999)-(RANK[b.id]??999))}
// dynamic details: each {slot} is rolled when a challenge is dealt
export const SLOTS={
person:['a classmate or coworker','a neighbor','someone who works at a shop you visit','someone you only half know'],
place:['at a coffee shop','at a store','at a park','at the library'],
activity:['lunch','a walk','a coffee','a game'],
space:['your desk','your closet','one drawer','your backpack','your phone’s photo roll'],
spot:['a museum or gallery','a café you’ve never tried','a park across town','a bookstore','a local market'],
minutes:['15','20','25']};
export const roll=()=>Object.fromEntries(Object.entries(SLOTS).map(([k,v])=>[k,v[Math.floor(Math.random()*v.length)]]));
export const fill=(text,v)=>text.replace(/\{(\w+)\}/g,(m,k)=>(v&&v[k])||(SLOTS[k]?SLOTS[k][0]:m));

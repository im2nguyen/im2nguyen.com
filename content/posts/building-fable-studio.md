---
title: "How I created a series of illustrated fables"
date: 2027-01-01T12:00:00-08:00
draft: false
---

A while back, I read an article about someone potentially using a hair dryer to win a bet on how hot it’d get in Paris. Of all the things I would’ve looked up before placing this bet, the location of the thermometer at Charles de Gaulle Airport wouldn’t have been one of them.

Apparently, Polymarket used the readings from a weather station at the airport to determine who won the bet. While it’s unclear whether anyone actually used a hair dryer, [Météo-France filed a complaint](https://www.theguardian.com/world/2026/apr/23/hairdryer-or-lighter-french-police-look-at-claim-of-sensor-tampering-to-win-weather-bets) after noticing some irregularities with one of their sensors.

An essay on the dangers of prediction markets seemed a little too serious for a story about someone potentially taking a hair dryer to an airport. So I asked ChatGPT to help me come up with a fable.

In [The Maybe Market](/fables/stories/the-maybe-market/), a woman buys a Maybe that her hat will blow away. She pays three pennies for it and gets ten if it does. She spends the rest of the afternoon looking for windy places.

<video controls muted playsinline preload="metadata" width="100%" aria-label="The wind lifts the woman’s hat off her head" src="/images/fable-studio/hat.mp4"></video>

Eventually, people start buying Maybes on which hat the hatmaker will make next. For two pennies, the hatmaker buys a Maybe that he’ll make the hat with wings.

You don’t have to know anything about prediction markets to find it funny that the hatmaker’s betting on which hat he’ll make. I ended up writing three more fables on [algorithmic feeds](/fables/stories/the-measure-of-a-story/), [artificial intelligence](/fables/stories/the-thinking-board/) and [hustle-maxing](/fables/stories/the-department-of-potential/).

![The four illustrated stories in Fable Studio](/images/fable-studio/fable-studio-shelf.png)

## Writing the fables

Looking through my ChatGPT history, it’s surprising how much of the back and forth was over a word or two. In one of the earlier drafts, the man with the yellow cart sold Maybes in the town of Perhaps. Besides how confusing it’d be to buy a Maybe in Perhaps, why did the town need a name?

At one point, we got into a discussion about the word “remainder.”

> why remainder and not “rest” i feel like some of the style youre using is adding complexity and not charm

ChatGPT also came up with one of my favorite lines in the story. When the man first comes to town, he puts up a big purple sign.

> MAYBES!  
> Fresh possibilities at reasonable prices.

The next few sentences went into quite a bit of detail about what he was selling. The sign did a pretty good job of explaining that on its own, so we took them out.

Since there were a few more stories to write, I was curious how much of our back and forth would be useful for the next one. Some of my feedback was along the lines of “what does this mean lol”.

> can you distill this into a writing skill? what made this story good?

One thing the skill didn’t account for was which details were worth revisiting. In The Thinking Board, for example, it took six men to carry the mayor’s board. As I read through the rest of the draft, I kept running into the six men.

I just wanted you to know it was a really big board.

To be fair to ChatGPT, a little piece of blue ribbon the hatmaker sets aside early on in The Maybe Market turns out to be pretty important towards the end of the story. How was it supposed to know we were done with the six men?

With each subsequent fable, we’d revisit the writing skill and incorporate the feedback that would be useful across stories. Once we had a draft, I’d bring it over to Claude to work through some of the awkward phrasing.

## Building Fable Studio

While illustrating a couple of stories with Nano Banana a while back, I ran into an issue. Each illustration looked fine on its own. As soon as you put two of them next to each other, something was slightly off.

The Maybe Market alone has 38 illustrations. Besides keeping the hatmaker recognizable throughout the story, I wanted all four books to look like they belonged to the same collection. There was also the issue of timing. As you scrolled through a story, parts of the illustrations would move along with the words. If you chose to listen to it, the narrator would set the pace.

After looking around for a tool that did all of this, I worked with ChatGPT on a product requirements document (PRD) and the architecture for a publishing platform. Claude Code used the PRD to build Fable Studio.

If you look at the top right corner of the screenshot below, you’ll see Claude’s first attempt at drawing the town. The illustration in the middle is the one that made it into the book.

![The original drawing of the town alongside the watercolor I used in The Maybe Market](/images/fable-studio/storyboard.png)

Claude wrote a TypeScript script that drew the illustrations using SVGs. The placeholder narration sounded like the adults in Charlie Brown. Surprisingly, listening to a bunch of wah wah wahs while scrolling through the illustrations gave me a pretty good idea of how well the story was paced.

Since I already had a [fal.ai](https://fal.ai/) account, I gave Claude a budget and let it pick the models. It picked Nano Banana!

The inspiration for the illustrations came from E. H. Shepard’s drawings in Winnie-the-Pooh. After a few rounds of feedback on the sample illustrations, we settled on a style that I could save in Fable Studio and reuse across the collection. Each story also had its own set of reference images for recurring characters and objects, like the hatmaker and the yellow cart.

## Animating the illustrations

Early on in The Maybe Market, the hatmaker makes the woman a new hat every spring. Each year, the brim gets a little wider until there’s enough shade under it for two.

We tried animating this by starting with the illustration of the woman wearing the smaller hat and ending with the one of her wearing the larger one. Here’s what one of the first attempts looked like.

<video controls muted playsinline preload="metadata" width="100%" aria-label="Early watercolor transition between the two hat illustrations" src="/images/fable-studio/wet-paint.mp4"></video>

Claude gradually replaced parts of the first illustration with the second, similar to how watercolor spreads on paper. This worked pretty well when we wanted to fill the wall of the hatmaker’s shop with drawings.

<video autoplay muted loop playsinline width="100%" aria-label="Drawings gradually fill the wall of the hatmaker’s shop" src="/images/fable-studio/drawings.mp4"></video>

In the hat example, however, the hatmaker and the woman were standing in slightly different positions in the two illustrations. As a result, in addition to the hat getting wider, both of them started melting.

We ended up using four different brim sizes and switching between them as you scrolled through the sentence.

<video controls muted playsinline preload="metadata" width="100%" aria-label="The brim grows wider in four steps while the people stay in place" src="/images/fable-studio/growing-hat.mp4"></video>

For some of the subtler animations, like a tree swaying in the wind, Claude could get away with bending part of the illustration. In The Measure of a Story, it tried doing something similar with people by keeping their feet planted and bending their arms and legs at the joints. The clapping looked particularly odd.

What worked well in The Thinking Board was to generate four to six drawings of the same person in different poses. We ended up doing the same thing for The Measure of a Story. We also needed a copy of the scene without the person in it so that when someone got up from a stool, you could see the empty stool behind them.

Each pose change corresponds to the timestamp of a word in the narration. If you speed up the narration, the animation speeds up with it.

One of my favorite parts of this project came out of trying to figure out where to put the play button. I asked Claude to mock up a couple of different places where readers could play the story and jump to a specific page.

<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2%">
<a href="/images/fable-studio/bottom.png"><img src="/images/fable-studio/bottom.png" alt="Timeline at the bottom of the page"></a>
<a href="/images/fable-studio/margin.png"><img src="/images/fable-studio/margin.png" alt="Timeline in the left margin"></a>
<a href="/images/fable-studio/ribbon.png"><img src="/images/fable-studio/ribbon.png" alt="Blue ribbon marking your place in the story"></a>
</div>

The first two options were pretty much what I had in mind. If you look closely at the third, you’ll notice Claude took the blue ribbon from the woman’s hat and used it to keep your place in the story. That one hadn’t occurred to me and was by far my favorite.

## Using Fable Studio

By the time I got to the fourth story, The Department of Potential, this was my entire request to Claude Code after we’d finished editing the story.

> please import this into the fable studio and draw up the sample

One of the requirements in the PRD was that Claude Code could interact with Fable Studio through an API. This came in handy when a change affected several illustrations. For example, changing the way a character looked could involve going through an entire story to find every illustration they appeared in. Claude Code could do that in one go.

For a single illustration, it was usually quicker to open up the storyboard, describe what needed to change and compare the results side by side. Either way, the updated illustrations showed up in the preview alongside the text and narration. I ended up splitting my time pretty evenly between Claude Code and Fable Studio.

Building the studio and putting the collection together took about three days, partly because I kept hitting Claude Code’s usage limits. The total bill for fal.ai came out to $44.11 across all four stories, including all the iterations. Of that, $38.63 went towards Nano Banana’s image editing endpoint.

![My fal.ai usage across the four fables](/images/fable-studio/fal.png)

## Closing thoughts

Of the four stories, [The Thinking Board](/fables/stories/the-thinking-board/) was a little ironic to work on given how much help I had from AI.

In the story, the farmer and the grocer spend an entire day sorting apples by size. The following week, the farmer brings out a wooden board with three progressively larger holes and a basket under each one. They roll the apples down the board and are done by lunch.

When the baker comes by the grocery store, he asks if he can still pick out his own apples for his pies.

I can relate to the baker. I was more than happy to let Claude pick the models, animate the illustrations and sync them with the narration. Meanwhile, here we were going back and forth over “remainder” and “rest.”

What got me started on these fables was how absurd it seemed that someone might take a hair dryer to a weather station. Somewhere along the way, the characters started getting awfully familiar.

You can [read or listen to all four fables here](/fables/). I’d love to know if any of the characters remind you of someone you know.

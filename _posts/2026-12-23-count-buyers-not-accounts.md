---
title: "Your biggest customer might be hiding in 30 accounts"
description: "Census data shows where the double counting sits: in your largest customers. That makes it a smaller job to fix than it sounds."
date: 2026-12-23 02:05:00 -0500
topic: Data
published: true
---
A company that maintains equipment for fast food restaurants was up for sale. The seller's pitch showed more than 80 locations across six brands, which looks like a safe spread of customers. Then someone checked who owned them.

{% include figures/buyers-deal.html %}

About 30 of the locations belonged to one franchise group. That group could walk away with 38% of the revenue, and its contract was up in 14 months. The story comes from a person who reviewed the deal and wrote about it without naming the company ([Searchfunder](https://searchfunder.com/post/when-ten-customers-are-really-just-one-1)), so we can't check the numbers. The mistake is easy to make, though. The seller counted places, and the buyer needed to count decisions.

We wanted to know how common that is among companies that sell to wholesalers and manufacturers. The US Census Bureau counts both firms and locations, so we looked.

## Small customers are one place. Big ones are nine.

{% include figures/buyers-size.html %}

A wholesaler with under $5 million in sales has one location, near enough. Above $100 million, the average is more than nine. Manufacturers follow the same curve and reach almost six.

So the double counting isn't spread evenly through your CRM. It collects in the accounts that matter most to your revenue. You can leave the small ones alone.

Fastenal, which sells industrial supplies, shows why the difference matters. It reports customer sites, and says a customer with several locations has several sites. In the third quarter of 2026 its active sites fell 8% to 90,759 while sales rose 15%, mostly because it sold more to its largest sites ([Fastenal earnings release](https://s25.q4cdn.com/185498701/files/doc_financials/2026/Q3/Q3-2026-Earnings-Release-Final.pdf)). Anyone reading the site count as a customer count would have guessed the business was shrinking.

## Accountants settled this years ago

US public companies have to disclose any customer worth 10% or more of revenue. The rule says entities known to be under common control count as a single customer ([ASC 280, via Deloitte](https://dart.deloitte.com/USDART/home/codification/presentation/asc280-10/roadmap-segment-reporting/chapter-5-entity-wide-disclosures/5-7-information-about-major-customers)). Three subsidiaries at 5% each make one 15% customer.

Your finance team may already think this way. Your sales reports probably don't.

## Counting by location hides what's happening

Say a customer buys from you through three branches, and each branch is its own account. Here is one quarter, with made-up numbers.

{% include figures/buyers-branches.html %}

Read by account, Oakville is a crisis and the other two are fine. A rep calls Oakville, hears the branch has closed, and marks it as lost.

Read by buyer, orders fell from $90,000 to $72,000. Hamilton picked up some of Oakville's volume and the rest went somewhere else. No one calls to ask, because no single account in your CRM looks like a $90,000 customer.

Closures like that are common. When two researchers asked business customers of a financial service why they had left, about 60% gave reasons the supplier couldn't control, such as a business closing or a decision made at head office ([Bogomolova and Romaniuk, Journal of Business Research](https://ideas.repec.org/a/eee/jbrese/v62y2009i3p291-296.html)). You need the whole buyer in view to tell a closed branch from a customer who is leaving.

## Matching by name won't get you there

The tempting fix is software that merges similar names. A September 2026 study tested five matching methods on companies that win US federal contracts. In almost a quarter of the pairs that belonged to the same corporate family, the two names had no word in common. The best method found fewer than 5% of those ([Gupta, arXiv](https://arxiv.org/abs/2609.04269)). It's a preprint by one researcher, so the exact figures may move. The problem is easy to recognize, though: a company gets acquired and keeps its old name on the door.

A person who knows the customer will beat the software on your top accounts. Use this to settle arguments:

| Evidence | Trust it? |
|---|---|
| Same parent company on the invoice | Yes |
| Same person approves the orders | Yes |
| Same email domain | Usually. Check franchises and dealers. |
| Same phone number or address | Only with something else beside it |
| Similar name | No. Look it up. |

## Do the top 50 this week

Write your rule first. Ours is: *a buyer is the group of accounts where the same person or team decides who gets the order.* That's narrower than the accounting rule on purpose. Two divisions with one parent and separate purchasing teams are two sales conversations.

Sort customers by the past 12 months of revenue and take the top 50. Ask the rep on each one a single question: who else on our list buys for the same company? Put the answer in a "buyer" column, then rerun your top customers and your slowing customers by buyer.

If both lists come back in the same order, you've lost an afternoon. If they don't, you've found your next call. The same column drops into the [Quiet Accounts Finder](/downloads/quiet-accounts-finder.xlsx) as the customer name.

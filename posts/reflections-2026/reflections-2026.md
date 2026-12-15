---
title: "Reflections on one year of learning mechanics"
author: "Arthur Jacot, Clémentine Dominé, Daniel Kunin, Dhruva Karkada, Eric J. Michaud, Eric Regis, Florentin Guth, Jamie Simon, Joey Turnbull, Mason Kamb, Raymond Fan"
date: "2026-12-12"
description: "One year after the retreat that produced our perspective paper, we take stock of progress on the open directions and say what we think should come next."
tag: "Article"
unlisted: true
thumbnail: "reflections-2026/retreat-2026.jpg"
---

<style>
  .post-figure { margin: 2em 0 1.5em; text-align: center; }
  .post-figure img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  .post-figure figcaption {
    font-size: 0.85rem;
    line-height: 1.5em;
    color: rgba(0, 0, 0, 0.55);
    margin: 0.6em auto 1.5em;
    font-style: italic;
    text-align: center;
    max-width: 600px;
  }
  /* pandoc wraps the images in a <p>, so lay out whichever element holds them */
  .post-figure .figure-row,
  .post-figure .figure-row > p { display: flex; gap: 0.5em; margin: 0; }
  .post-figure .figure-row img { flex: 1 1 0; min-width: 0; margin: 0; }
  .post-body h4 { margin-bottom: 0.75em; }
  .post-body .references-list { padding-left: 1.6rem; font-size: 0.92rem; }
  .post-body .references-list li { margin-bottom: 0.5rem; line-height: 1.5; }
</style>

## Introduction

A year ago, a number of us met up for a weeklong retreat to discuss the state and future of deep learning theory. The result was [a perspective paper](https://arxiv.org/abs/2604.21691) which argued that a comprehensive scientific theory of deep learning is on the way. In that paper, we suggested the name "learning mechanics" for the nascent fundamental science of neural nets, sitting below and supporting mechanistic interpretability the way physics sits below and supports biology.

To put it mildly, we were pretty sure this was going to be controversial. Deep learning theory is a rather embattled field in the AI world. The prevailing attitude was and is pessimistic, a la [*ignoramus et ignorabimus*](https://en.wikipedia.org/wiki/Ignoramus_et_ignorabimus): neural nets are huge and messy, they grow to be as complex as the data they're trained on, and there's certainly no hope of giving a simple, complete mathematical characterization of a function that can distinguish cats and dogs, let alone prove conjectures and write poetry. This is definitely exacerbated by the fact that most of us were told in our Intro to ML classes that neural nets are incomprehensible black boxes, and the fact that it's easier to give up.

We wrote this paper because we think that's wrong and there is fundamental theory to be had here—not a simple, complete description of the trained network, but a description of the learning process and the sorts of data statistics it preferentially extracts. [*Wir müssen wissen; wir werden wissen!*](https://www.goodreads.com/quotes/1010538-wir-mussen-wissen-wir-werden-wissen-we-must-know-we) Such a picture would obviously be very useful for lots of downstream purposes (e.g., AI safety), so we should figure it out! There's already been a great deal of progress towards such a science, and we gave both a review of the field as it stands and a list of open directions to guide progress in the coming years.

When we posted the paper in April, the response was huge and mostly positive ([though not entirely](https://www.lesswrong.com/posts/2WkeiYFT5p3ph8Pkf/quick-paper-review-there-will-be-a-scientific-theory-of-deep)). It turned out that lots of people resonated with the message, and some of us started getting invitations to give talks on learning mechanics and messages from students and young researchers seeking to join the field. The last year has been a flurry of both technical and organizational work as we try to foster this nascent science while the research and broader AI landscapes shift beneath us.

One year on from the original retreat, we met for a second one, and we thought it'd be an apt time to publicly take stock of the state of the field. This post is the product of many recent group discussions we've had and broadly summarizes how we see what's happened, what's changed, and what we should do next. It's largely aimed at newcomers and outsiders, though experts might still find it interesting (and will probably know the papers we point to). We'll be casual in style and make no attempt to be comprehensive, instead emphasizing broad themes and trends as we see them. Feel free to jump around from section to section.

<figure class="post-figure">
<div class="figure-row">
<img src="retreat-2025.jpg" alt="Participants of the 2025 learning mechanics retreat standing in front of autumn trees.">
<img src="retreat-2026.jpg" alt="Participants of the 2026 learning mechanics retreat holding up a large sheet of paper.">
</div>
<figcaption>Learning mechanics retreats in 2025 (left, Massachusetts) and 2026 (right, California).</figcaption>
</figure>

## Progress on open directions

Our [learning mechanics perspective paper]({{WHITEPAPER_URL}}) laid out ten key open directions for future work. Some of these have seen important progress in the last year, and here we'll summarize that progress as we see it.

#### Open Direction 1: What are simple, solvable models of genuinely deep, nonlinear learning?

We have continued to see creative new models of genuinely nonlinear learning developed by the community. These analyses have shed light on feature learning and the role of depth. Each of these models captures a slice of fully nonlinear learning dynamics. No consensus has yet emerged as to the best such model to study. Nonetheless, these efforts are exciting progress toward understanding how neural networks learn structure from data.

Three directions stand out:

- **Saddle-to-saddle and incremental learning.** In many simplified settings, learning unfolds in stages as the dynamics jump between saddle points of the loss landscape, with long plateaus of minimal loss change followed by rapid drops. Recent work on [saddle-to-saddle dynamics](https://arxiv.org/abs/2512.20607) develops this picture across fully connected, convolutional, and attention architectures, connecting learning plateaus to the progressive recruitment of neurons, filters, and heads. [Sequential group composition](https://arxiv.org/abs/2602.03655) offers a particularly explicit example: two-layer networks trained to perform group composition learn the task one irreducible representation of the group at a time, in an order determined by the statistics of how the group elements are encoded.
- **Polynomial and tensor-network models.** These models use polynomial and multilinear interactions to preserve nonlinear expressivity while retaining some analytical tractability. [Deep polynomial regression (DPR)](https://arxiv.org/abs/2610.25652) models a shallow MLP using a fixed polynomial feature expansion between two trainable linear maps. This preserves the ability to learn representations while yielding simplified ODE equations that approximate MLP learning trajectories. In a similar vein, [tree tensor networks](https://arxiv.org/abs/2609.13057) generalize deep linear networks to *multilinear* networks that can be expressed through tensor diagrams. These networks efficiently represent Boolean formulas, including targets that gradient descent provably cannot learn in polynomial time. They nevertheless retain enough structure to permit rigorous analysis of their loss landscapes, suggesting that their learning dynamics may also admit a tractable description.
- **Iterative spectral procedures as surrogates for deep learning.** A complementary approach aims to capture feature learning in more realistic architectures and settings through simplified rules, or ansätze, for how representations evolve during training. [Neural LoFi](https://arxiv.org/abs/2605.13612) describes hierarchical feature learning through an iterative spectral procedure: each layer selects directions with accessible low-degree correlations to the target, then builds new features from them. Its [recent extension](https://arxiv.org/abs/2610.32849) incorporates feedback from later layers to earlier representations. LoFi is a close cousin of [recursive feature machines](https://arxiv.org/abs/2212.13881), an earlier stylized, closed-form description of hierarchical feature extraction in deep neural nets. These models offer tractable ways to study how depth builds useful features and how interactions between layers shape their development.

#### Open Direction 2: What would a theory capable of capturing structure in natural data look like?

Meta's reference implementation of Llama 3's core architecture fits in roughly 300 lines of Python, about 10 kilobytes of code, yet its 70-billion-parameter model was pretrained on over 15 trillion tokens, equivalent to roughly 60 terabytes. It is reasonable to guess from this that the structure in the data is more important for the creation of today's intelligent models than either the architecture or the optimizer. To adapt [James Carville's famous slogan](https://en.wikipedia.org/wiki/It%27s_the_economy,_stupid), "it's the data, stupid!"

In some sense, understanding the structure of natural data is the most important stepping stone toward a theory of deep learning. Ironically, however, our best models of natural data are the very neural networks we are trying to understand! What is to be done?

There are a few overarching strategies for handling this situation. One of these is to build synthetic data models, intended to capture some aspects of the structure believed to exist in real-world data, which have simple analytical definitions that allow theorists to study the properties of these distributions and of the neural networks trained on them. The last year has been a big one for synthetic data models: we saw many papers treating [hidden Markov models](https://arxiv.org/pdf/2602.02385), the [random hierarchy model](https://arxiv.org/abs/2307.02129) (RHM), and [group-compositional sequence tasks](https://arxiv.org/abs/2602.03655). Consensus has yet to be reached on the relative merits of these different synthetic distributions.

A different approach is to try to construct theories of the behavior of neural networks in training or learning as parameterized functions of certain data statistics, which can then be readily measured even on natural data. By taking these statistics as inputs, these approaches avoid needing to construct the data distribution in detail in order to understand it. In this approach, too, we saw much work this year. We saw theories of diffusion models phrased in terms of [covariance statistics](https://arxiv.org/pdf/2602.02908), [local patch statistics](https://arxiv.org/pdf/2607.08041), and [NTK features](https://arxiv.org/pdf/2609.35377); we saw [predictions of neural scaling law exponents in terms of other measurable exponents](https://arxiv.org/pdf/2602.07488); and we saw work predicting kernel regression learning curves in terms of the data's covariance in input space [[1](https://arxiv.org/abs/2510.14878), [2](https://arxiv.org/abs/2510.04780)].

#### Open Direction 3: Does deep learning implicitly minimize some notion of functional complexity?

One promising approach to explaining the puzzles of generalization is to prove that deep networks have a bias towards learning "simple," low-complexity functions that can be specified with a relatively small number of parameters and are therefore estimable from a small dataset. The crux of this research program is to make precise the sense in which DNNs have low complexity: what do we mean by "simple"? This program has been successful in simple neural network models (e.g., linear networks and shallow MLPs), but no existing complexity measure is good enough to describe realistic networks.

A common intuition is that DNNs are implementing a computational Occam's razor, finding the "simplest" program that fits the data. This raises the question of whether the right complexity measure for DNNs should be a form of algorithmic complexity measure, in the same family as Kolmogorov complexity or circuit complexity.

Previous works[>See, e.g., [Poggio et al. (2017)](https://arxiv.org/abs/1611.00740) and [Schmidt-Hieber (2020)](https://arxiv.org/abs/1708.06633).<] have connected the number of non-zero parameters in a DNN and different notions of computational complexity. The limitation is that the number of non-zero parameters is very hard to optimize, because it is a discrete quantity. The technical roadblock is the need to connect some *continuous and optimizable* complexity measure to a notion of *algorithmic* complexity.

The new ["Harder than Monte Carlo" (HTMC) norm](https://arxiv.org/abs/2511.20888) is a possible answer. This norm—which is convex and differentiable—captures the circuit complexity of real valued functions that are "hard enough to approximate," and an almost tight match is shown to the minimum $L^1$ weight norm of a DNN that realizes the function. Much remains to be done, including connecting gradient-based training to minimization of the HTMC norm.

#### Open Direction 4: How do we formally define the features learned by neural networks?

The terms "feature" and "feature learning" are used in deep learning research communities in different ways.[>See also our recent post, [What is a feature?](/what-is-a-feature/)<] In the early days of deep learning, the folklore was that deep neural networks could beat existing computer vision approaches because they could *learn* features, in contrast to methods that performed regression on a fixed set of hand-coded features, like SIFT descriptors or histograms of oriented gradients (HOG). In the deep learning theory community, "feature learning" has a similar meaning, and denotes settings where learning cannot be modeled as linear regression on a fixed set of features. Kernel regression, for instance, does not learn features.

There is now a widespread effort to characterize the learning dynamics and resulting solutions obtained by feature-learning networks. In cases where the task itself has symmetries and/or spectral structure, we are beginning to understand how model weights evolve towards certain structures like [induction heads](https://arxiv.org/abs/2607.11875) or [irrep-specialized neurons](https://arxiv.org/abs/2602.03655). In these cases, "features" could refer to these specific weight configurations. In cases where the model is in the very wide muP regime or the minimizer can be directly characterized, new analyses show how outliers in the spectra of weight matrices [emerge from the initially-random bulk](https://arxiv.org/abs/2605.07870), and that [the bulk reflects fitted noise](https://arxiv.org/abs/2509.24882). In this view, the signature of the emergence of features is the evolution of the top of the weight spectrum.

In yet other cases where the nature of learning is well described by `word2vec`-like dynamics, recent work shows that geometric structures in the hidden representations [originate in low-order statistics of the data itself](https://arxiv.org/abs/2602.15029). Here, the features are the low-dimensional descriptions of the representation geometry. In a rhyme from a different line of work, [Neural LoFi](https://arxiv.org/abs/2605.13612)'s stylized model of feature learning consists of low-rank spectral filtering at each layer. Identifying low-rank structure in the data is also the principal learning challenge in [multi-index models](/multi-index-feature-learning/). In these cases, one might understand "features" to be selected spectral directions or components of the target. While we aren't exactly converging on a single formal definition of a learned feature, these results are beginning to clarify concrete phenomena that occur in neural network training, and this project will bring us closer to a shared understanding of what "feature learning" actually entails.

The mechanistic interpretability community also has a related concept of a "feature" which originated from empirical studies of neural network activations, where it broadly meant *a unit (e.g., a neuron) that responded to some property of input data.* Eventually, this definition shifted to something more like *a function of the input $f(x)$ whose value is linearly represented in neural network activations*. Making additional assumptions on these features (such as that they are sparse), the field then focused on enumerating these features using techniques like sparse autoencoders.

This year, there has been continued discussion in the interpretability literature about what the most natural notion of a "feature" is in neural network activations, and what methods we may use to identify these features. For instance, one line of work has continued to find [*feature manifolds*](https://simplex.pub/character-counts/) in neural network activations, where activations organize with interesting *geometry* in low-dimensional subspaces. The existence of these manifolds [poses some problems](https://arxiv.org/abs/2604.28119) for whether sparse autoencoders decompose activations into sensible units. Other work has sought to decompose the [*parameter space*](https://www.goodfire.com/research/interpreting-lm-parameters) of networks instead of their activations, which may sidestep some of the challenges that techniques that decompose activations, like sparse autoencoders, face.

#### Open Direction 5: Can we predict scaling law exponents a priori?

Across many orders of magnitude, a model's loss falls as a power law in its size, training data, and compute. These "scaling laws" are perhaps the single most important insight driving progress in modern AI.

The ubiquity of these scaling laws suggests that they reflect something fundamental about learning. A complete theory of deep learning should be able to *predict* these exponents from the data, architecture, and optimizer. This year saw several angles of attack on this problem:

- **Power laws in text corpora as the origin of neural scaling laws.** A promising approach to deriving scaling laws comes from looking at correlational structure in the data statistics. [Recent work in this vein](https://arxiv.org/abs/2602.07488) measures two properties of the dataset to predict a power law: the correlation decay for tokens across a document, and the next-token entropy (uncertainty) decay, given the running token count. With no free parameters, their scaling law prediction matches the exponents measured for small transformers trained on TinyStories and WikiText.
- **The architecture and training objective as the origin of scaling laws, not the data.** Another theory investigating [how transformers predict random walks over random graphs](https://arxiv.org/abs/2601.10684) suggests that power laws within the data are in fact not important to scaling exponents, and that they are instead due to the cross-entropy objective and basic properties of sequence-modeling tasks.
- **Softmax as the origin of scaling exponents.** This year saw an argument that [basic facts about the neural network's softmax nonlinearity determine certain scaling exponents](https://arxiv.org/abs/2602.03685). In particular, this view asserts that train-time scaling exponents are always $1/3$. This is plausibly close to exponents observed in transformer models, and the authors observed $1/3$ exponents even when training on isotropic data. A related [position paper](https://arxiv.org/abs/2606.25008) argued that modern LLMs belong to a single universality class whose exponents are fixed by mechanisms like this one. This hypothesis is quite important if true, but assessing whether it is true or not will require a great deal of stress-testing, which we hope to see in 2027.
- **Scaling laws for test-time compute.** Models have continued to improve despite our having already exhausted the entire internet, thanks largely to test-time compute. This is a new scaling axis for which theories are being developed. For example, if [many solutions are sampled and evaluated at test time](https://arxiv.org/abs/2502.17578), a power-law emerges due to a competition between an exponential number of attempts and a polynomial pass rate for each attempt.
- **Scaling agentic systems.** As agents have become more prevalent, others have begun looking for scaling laws in multi-agent systems. It remains an open question whether scaling laws exist in this setting, as [empirical work on the subject found the answer was highly task-dependent](https://arxiv.org/abs/2512.08296).

#### Open Direction 10: In what sense do large models learn similar representations?

This year has seen continued work studying the extent to which different networks universally learn similar representations. In interpretability, a known ["character count" feature manifold](https://transformer-circuits.pub/2025/linebreaks/index.html) was [replicated in a variety of open-weight models](https://huggingface.co/spaces/t-tech/manifolds), giving evidence that different networks learn similar low-level representations of specific computational variables. Other work observed similar ["representational universality" of periodic representations of numbers](https://arxiv.org/abs/2604.20817) across different language models with different architectures.

There is by now a broad consensus that large models learn similar representations in some sense. Identifying the precise sense is probably downstream from determining a general method of *measuring* "similarity," and we saw much empirical work on such measurement methods. Work seeking to clarify the Platonic Representation Hypothesis found that [differences between representations of individual inputs are more shared than their absolute positions](https://arxiv.org/abs/2609.24209), and other work found indications that [standard measures of representation similarity are reduced in the presence of superposition](https://arxiv.org/abs/2604.00208). Changing tack, a new approach seeks ["Rosetta neurons"](https://arxiv.org/abs/2606.03990)—specific neurons that are universal across models—and assesses how their number and properties scale with model size.

On the theoretical side, neural networks were shown to learn universal representations [when trained on synthetic data from the random hierarchy model](https://arxiv.org/abs/2610.07168). This year also saw work [proving the existence of perfect rotation alignment for JEPAs](https://arxiv.org/abs/2610.39302) trained on "good views" of the same world state (under simplifying assumptions and for a certain notion of the term) and arguing that [weak notions of alignment at adjacent layers can imply stronger ones](https://arxiv.org/pdf/2607.08561) and propagate across layers.

## What's next?

#### The big crux: hierarchical structure in data and how it is learned

Over the last year, many of us independently converged on a deep sense that the bottleneck for progress in the fundamental science of deep learning is *our inability to describe either the structure in data or how deep learning extracts it.* In particular, we find it inevitable that real data have some kind of hierarchical or compositional structure, and that deep learning adaptively explores this hierarchical structure in search of learnable signal. In this view, the advantages of deep learning over other methods—including its generalization in spite of the curse of dimensionality—flow from this central process.

We share a sense that several deep questions are bottlenecked by not having even a working description of *some* of this hier/comp data structure or even a *cartoon* of how deep learning extracts it. Examples can even be found in our own Open Directions. Take, for example, Open Directions [8](/openquestions/understanding-curvature) and [9](/openquestions/what-makes-a-good-optimizer), which ask how loss curvature interplays with architecture and generalization, and generally what makes for a good optimizer in deep learning. It seems all but impossible that we will answer these questions compellingly before we first have a basic description of *what deep learning is doing.* We anticipate that having such a basic picture will allow a terrific amount of downstream science to be done and big questions given answers.

By comparison, the study of fixed-feature machines (i.e., linear/kernel/random feature regression) allowed answers to deep questions about overfitting and interpolation, but hit a wall on any question that involved feature learning. We think that the right new object of study will get us past that wall (to the next wall, since that's how science goes).

In particular, we want to see the following:

- studies of data structure and statistics that center the data itself, not the model that trains on it;
- characterizations of hierarchical and compositional structure in data;
- characterizations of how this structure is learned dynamically by a deep-learning-esque model;
- a connection from all of this back to some basic mathematical notion of simplicity bias in deep learning.

Many of us intend to work on these things ourselves in the coming year.

#### New frontiers for learning mechanics

The above is our vision for fundamental progress on the age-old questions. In addition, there are new questions: the landscape of deep learning has changed, and certain topics have grown in importance and now seem ripe for a good learning-mechanics-style stab at them. These topics include:

- reinforcement learning, particularly in the context of LLM finetuning;
- floating point quantization;
- mixture-of-expert systems;
- model distillation;
- agent swarms and model sociology/ecology.

These are very good areas for a scrappy young grad student to try to do an important project. A good inroad on any of these topics would involve identifying a mathematical relation between important quantities and providing a simple model or calculation that explains that relation.

We also strongly advocate for greater allyship with mechanistic interpretability and AI safety. These communities have different roots than ours, but we share an interest in developing understanding of large models, and we have much to gain from working together. The relationship between academic deep learning theory and these communities has historically been marked by the cordial mutual disdain so common between neighboring fields. Thankfully, this has started to change in the last year in big ways, and we have seen a marked growth in cross-community collaborations and workshops. That's great, and it should continue to grow.

Furthermore, the academic deep learning theorist ought to take note that AI safety is growing and onboarding new members at an astonishing rate. For most deep learning theory papers, most of the potential audience will soon be AI safety folks.{fn: Since AI safety researchers tend to convert other researchers to AI safety, the community is apt to grow very fast indeed! For this phenomenon, we humbly suggest the acronym <em>RSI,</em> for "recursive safety indoctrination."} The savvy deep learning theorist—whether learning-mechanics-aligned or not—should write papers with this audience in mind. Explanatory blogposts on LessWrong, while they can be a chore to write, are probably quite worth the effort. It's also worth putting in effort to ensure that tried-and-true ideas from our field enter into the curriculum taught to new AI safety scholars, and several of us have put time this year into pedagogy for that community.

#### The pace of AI

AI is developing very fast, and is starting to do great damage to time-tested institutions. We are unanimous in thinking that it should move slower, that big labs should seek more public buy-in, and that money and hubris play far too big a role in all that's happening. We feel sadness for our academic cousins in pure mathematics who've had great swathes of their fruiting fields suddenly reaped by the big labs, and we worry for our own. (Certainly AI has gotten much better at the science of deep learning, and both conversational and code-writing AI use are now invaluable tools.)

At a time like this, it is important to speak your values courageously and act accordingly. One of the most important places to vote is in your choice of research problems. Given the pace of AI, compared to one or two years ago, we are all much less excited about doing capabilities research that makes AI go *faster.* Work that aids interpretability or oversight seems to us like a worthier cause.

Whatever our misgivings, these things are happening, and we must deal with them. One consequence we feel already is the profusion of AI-generated papers and the strain of the large conference system—and even of the much-beloved arXiv—under their weight. We expect the conference system and the arXiv to steadily degrade in their utility for finding and disseminating research. We don't know what to do about that other than to build new systems. As pointed out by others, we believe that going forward, smaller and more focused workshops should be preferred for communicating results and exchanging ideas within this community.

Bespoke online resources might bear some of the load. We're committed to making [learningmechanics.pub](/) a place for disseminating both new results and pedagogical content in the year to come. Perhaps, by the end of 2027, we ought to also see a dedicated forum for fundamental deep learning science the way that LessWrong serves the interpretability and safety communities.

## Bibliography

This post was written as a map of ideas, not papers, and thus generally did not name authors when papers were referenced, instead providing links to papers. For completeness, we here give an alphabetized bibliography of all papers linked.

<ol class="references-list">
<li>Randall Balestriero and Yann LeCun. [*Proving and improving the Platonic representation hypothesis with JEPAs.*](https://arxiv.org/abs/2610.39302) 2026.</li>
<li>Maissam Barkeshli, Alberto Alfarano, and Andrey Gromov. [*On the origin of neural scaling laws: From random graphs to natural language.*](https://arxiv.org/abs/2601.10684) International Conference on Machine Learning (ICML), 2026.</li>
<li>Usha Bhalla, Thomas Fel, Can Rager, Sheridan Feucht, Tal Haklay, Daniel Wurgaft, Siddharth Boppana, Matthew Kowal, Vasudev Shyam, Jack Merullo, Atticus Geiger, and Ekdeep Singh Lubana. [*Do sparse autoencoders capture concept manifolds?*](https://arxiv.org/abs/2604.28119) 2026.</li>
<li>Lucius Bushnaq, Dan Braun, Oliver Clive-Griffin, Bart Bussmann, Nathan Hu, Michael Ivanitskiy, Linda Linsefors, and Lee Sharkey. [*Interpreting language model parameters.*](https://www.goodfire.com/research/interpreting-lm-parameters) Goodfire Research, 2026.</li>
<li>Francesco Cagnetta, Leonardo Petrini, Umberto M. Tomasini, Alessandro Favero, and Matthieu Wyart. [*How deep neural networks learn compositional data: The random hierarchy model.*](https://arxiv.org/abs/2307.02129) Physical Review X, 2024.</li>
<li>Francesco Cagnetta, Allan Raventós, Surya Ganguli, and Matthieu Wyart. [*Deriving neural scaling laws from the statistics of natural language.*](https://arxiv.org/abs/2602.07488) International Conference on Machine Learning (ICML), 2026.</li>
<li>Yatin Dandi, Matteo Vilucchio, Luca Arnaboldi, Hugo Tabanelli, and Florent Krzakala. [*Deep learning as neural low-degree filtering: A spectral theory of hierarchical feature learning.*](https://arxiv.org/abs/2605.13612) Conference on Neural Information Processing Systems (NeurIPS), 2026.</li>
<li>Yatin Dandi, Matteo Vilucchio, Hugo Tabanelli, and Florent Krzakala. [*Neural LoFi with backward coupling: A spectral theory of cross-layer feature learning.*](https://arxiv.org/abs/2610.32849) 2026.</li>
<li>Leonardo Defilippis, Yizhou Xu, Julius Girardin, Emanuele Troiani, Vittorio Erba, Lenka Zdeborová, Bruno Loureiro, and Florent Krzakala. [*Scaling laws and spectra of shallow neural networks in the feature learning regime.*](https://arxiv.org/abs/2509.24882) International Conference on Learning Representations (ICLR), 2026.</li>
<li>Darshil Doshi, Wenjie Zhou, Corinna Elena Wegner, Daniel J. Korchinski, Santiago Acevedo, and Matthieu Wyart. [*A theory of Platonic representations in language models.*](https://arxiv.org/abs/2610.07168) 2026.</li>
<li>Amil Dravid, Yasaman Bahri, Alexei A. Efros, and Yossi Gandelsman. [*Neuron populations exhibit divergent selectivity with scale.*](https://arxiv.org/abs/2606.03990) 2026.</li>
<li>Deqing Fu, Tianyi Zhou, Mikhail Belkin, Vatsal Sharan, and Robin Jia. [*Convergent evolution: How different language models learn similar number representations.*](https://arxiv.org/abs/2604.20817) Conference on Language Modeling (COLM), 2026.</li>
<li>Zach Furman, Stephan Wäldchen, Yangda Bei, and Liam Hodgkinson. [*Benign loss landscapes can coexist with worst-case hardness.*](https://arxiv.org/abs/2609.13057) 2026.</li>
<li>Wes Gurnee, Emmanuel Ameisen, Isaac Kauvar, Julius Tarng, Adam Pearce, Chris Olah, and Joshua Batson. [*When models manipulate manifolds: The geometry of a counting task.*](https://transformer-circuits.pub/2025/linebreaks/index.html) Transformer Circuits Thread, 2025.</li>
<li>Henry Hunt, Mason Kamb, and Surya Ganguli. [*An exact information theory of generalization phase transitions in Bayesian diffusion models.*](https://arxiv.org/abs/2607.08041) 2026.</li>
<li>Arthur Jacot. [*Deep learning as a convex paradigm of computation: Minimizing circuit size with ResNets.*](https://arxiv.org/abs/2511.20888) 2025.</li>
<li>Dhruva Karkada, Joseph Turnbull, Yuxi Liu, and James B. Simon. [*Predicting kernel regression learning curves from only raw data statistics.*](https://arxiv.org/abs/2510.14878) International Conference on Learning Representations (ICLR), 2026.</li>
<li>Dhruva Karkada, Daniel J. Korchinski, Andres Nava, Matthieu Wyart, and Yasaman Bahri. [*Symmetry in language statistics shapes the geometry of model representations.*](https://arxiv.org/abs/2602.15029) International Conference on Machine Learning (ICML), 2026.</li>
<li>Yubin Kim, Ken Gu, Chanwoo Park, Chunjong Park, Samuel Schmidgall, A. Ali Heydari, Yao Yan, Zhihan Zhang, Yuchen Zhuang, Yun Liu, Mark Malhotra, Paul Pu Liang, Hae Won Park, Yuzhe Yang, Xuhai Xu, Yilun Du, Shwetak Patel, Tim Althoff, Daniel McDuff, and Xin Liu. [*Towards a science of scaling agent systems.*](https://arxiv.org/abs/2512.08296) 2025.</li>
<li>Clarissa Lauditi, Cengiz Pehlevan, and Blake Bordelon. [*Spectral dynamics in deep networks: Feature learning, outlier escape, and learning rate transfer.*](https://arxiv.org/abs/2605.07870) 2026.</li>
<li>Sunny Liu, Habon Issa, André Longon, Liv Gorton, Meenakshi Khosla, Alex Williams, and David Klindt. [*Similarity of neural network representations in superposition.*](https://arxiv.org/abs/2604.00208) 2026.</li>
<li>Yizhou Liu and Jeff Gore. [*Neural scaling universality: If exponents are fixed, time to understand coefficients.*](https://arxiv.org/abs/2606.25008) 2026.</li>
<li>Yizhou Liu, Ziming Liu, Cengiz Pehlevan, and Jeff Gore. [*Universal one-third time scaling in learning peaked distributions.*](https://arxiv.org/abs/2602.03685) International Conference on Machine Learning (ICML), 2026.</li>
<li>Giovanni Luca Marchetti, Daniel Kunin, Adele Myers, Francisco Acosta, and Nina Miolane. [*Sequential group composition: A window into the mechanics of deep learning.*](https://arxiv.org/abs/2602.03655) International Conference on Machine Learning (ICML), 2026.</li>
<li>Eric J. Michaud, Kyle J. Ray, Marmik Chaudhari, and Adam Shai. [*What does it take to find a feature manifold?*](https://simplex.pub/character-counts/) Simplex, 2026.</li>
<li>Tiberiu Musat, Tiago Pimentel, Nicolas Zucchet, and Thomas Hofmann. [*Invariant learning dynamics of transformers in inductive reasoning tasks.*](https://arxiv.org/abs/2607.11875) 2026.</li>
<li>Tomaso Poggio, Hrushikesh Mhaskar, Lorenzo Rosasco, Brando Miranda, and Qianli Liao. [*Why and when can deep—but not shallow—networks avoid the curse of dimensionality: A review.*](https://arxiv.org/abs/1611.00740) International Journal of Automation and Computing, 2017.</li>
<li>Adityanarayanan Radhakrishnan, Daniel Beaglehole, Parthe Pandit, and Mikhail Belkin. [*Mechanism for feature learning in neural networks and backpropagation-free machine learning models.*](https://arxiv.org/abs/2212.13881) Science, 2024.</li>
<li>Rylan Schaeffer, Joshua Kazdan, John Hughes, Jordan Juravsky, Sara Price, Aengus Lynch, Erik Jones, Robert Kirk, Azalia Mirhoseini, and Sanmi Koyejo. [*How do large language monkeys get their power (laws)?*](https://arxiv.org/abs/2502.17578) International Conference on Machine Learning (ICML), 2025.</li>
<li>Johannes Schmidt-Hieber. [*Nonparametric regression using deep neural networks with ReLU activation function.*](https://arxiv.org/abs/1708.06633) Annals of Statistics, 2020.</li>
<li>Adam Shai, Loren Amdahl-Culleton, Casper L. Christensen, Henry R. Bigelow, Fernando E. Rosas, Alexander B. Boyd, Eric A. Alt, Kyle J. Ray, and Paul M. Riechers. [*Transformers learn factored representations.*](https://arxiv.org/abs/2602.02385) 2026.</li>
<li>Chenming Shang, Yujin Tang, Jun Jie Ou Yang, Ruize Xu, Adam Breuer, and Nikhil Singh. [*Displacement geometry captures Platonic shared reality across models and modalities.*](https://arxiv.org/abs/2609.24209) 2026.</li>
<li>Jamie Simon, Daniel Kunin, Alexander Atanasov, Enric Boix-Adserà, Blake Bordelon, Jeremy Cohen, Nikhil Ghosh, Florentin Guth, Arthur Jacot, Mason Kamb, Dhruva Karkada, Eric J. Michaud, Berkan Ottlik, and Joseph Turnbull. [*There will be a scientific theory of deep learning.*](https://arxiv.org/abs/2604.21691) 2026.</li>
<li>Viacheslav Sinii and Nikita Balagansky. [*Chasing the counting manifold in open LLMs.*](https://huggingface.co/spaces/t-tech/manifolds) Hugging Face Space, 2026.</li>
<li>Joseph Turnbull, Berkan Ottlik, and Jamie Simon. [*A "feature ODE" describing the learning behavior of shallow MLPs on simple functions.*](https://arxiv.org/abs/2610.25652) High-dimensional Learning Dynamics (HiLD) Workshop at ICML, 2026.</li>
<li>Raphaël Urfin, Tony Bonnaire, Giulio Biroli, and Marc Mézard. [*First learn, then memorize: The spectral bias of diffusion models.*](https://arxiv.org/abs/2609.35377) 2026.</li>
<li>Binxu Wang, Jacob Zavatone-Veth, and Cengiz Pehlevan. [*A random matrix theory perspective on the consistency of diffusion models.*](https://arxiv.org/abs/2602.02908) International Conference on Machine Learning (ICML), 2026.</li>
<li>Arie Wortsman and Bruno Loureiro. [*Kernel ridge regression under power-law data: Spectrum and generalization.*](https://arxiv.org/abs/2510.04780) 2025.</li>
<li>Dan Yamins and Aran Nayebi. [*Contravariance theory: Strong alignment for minimal solutions to hard tasks.*](https://arxiv.org/abs/2607.08561) 2026.</li>
<li>Yedi Zhang, Andrew Saxe, and Peter E. Latham. [*Saddle-to-saddle dynamics explains a simplicity bias across neural network architectures.*](https://arxiv.org/abs/2512.20607) International Conference on Learning Representations (ICLR), 2026.</li>
</ol>

---

## Citation

{{CITATION}}

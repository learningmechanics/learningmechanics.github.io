---
title: "A tutorial on multi-index models: how neural networks learn features"
author: "Eshaan Nichani"
date: "2026-12-11"
description: "Multi-index models are a simple yet fundamental model of feature learning in shallow neural networks."
tag: "Article"
unlisted: false
thumbnail: "multi-index-feature-learning/section3_multi_index_model.png"
---

<style>
  .post-body .theorem-box {
    border-left: 3px solid #4a6fa5;
    background: #f5f7fa;
    padding: 0.9rem 1.1rem;
    margin: 1.4rem 0;
    border-radius: 0 4px 4px 0;
  }
  .post-body .theorem-box > :first-child { margin-top: 0; }
  .post-body .theorem-box > :last-child { margin-bottom: 0; }
  .post-body .remark-box { border-left-color: #4f9a7f; background: #f3f8f5; }
  .post-body .remark-box summary { font-weight: bold; cursor: pointer; }
  .post-body .remark-box[open] summary { margin-bottom: 0.6rem; }
  .post-body .callout {
    border-left: 3px solid #d9822b;
    background: #fdf6ee;
    padding: 0.9rem 1.1rem;
    margin: 1.4rem 0;
    border-radius: 0 4px 4px 0;
  }
  .post-body .callout > :first-child { margin-top: 0; }
  .post-body .callout > :last-child { margin-bottom: 0; }
  .post-figure { margin: 2em 0 1.5em; text-align: center; }
  .post-figure img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  .post-figure figcaption,
  .post-body .figure-caption {
    font-size: 0.85rem;
    line-height: 1.5em;
    color: rgba(0, 0, 0, 0.55);
    margin: 0.6em auto 1.5em;
    font-style: italic;
    text-align: left;
    max-width: 600px;
  }
  .post-body h4 { margin-bottom: 0.75em; }
  .post-body .nowrap { white-space: nowrap; }
  .post-body .cite a { text-decoration: none; }
  .post-body .references-list { padding-left: 1.6rem; font-size: 0.92rem; }
  .post-body .references-list li { margin-bottom: 0.5rem; line-height: 1.5; }

/* ── INTERACTIVE FIGURE: STEIN'S LEMMA (multi-index post §3.2.1) ── */

.post-body .stein-widget {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  margin: 1.4rem 0 0.4rem;
  user-select: none;
  -webkit-user-select: none;
}

.post-body .stein-panel {
  flex: 1 1 300px;
  min-width: 0;
}

/* Panel (a) reserves 58px more canvas width for its colorbar (see stein_widget.js);
   equal flex-grow keeps that exact difference, so both plots end up the same size. */
.post-body .stein-panel:first-child {
  flex-basis: 358px;
}

.post-body .stein-panel-title {
  font-size: 0.88em;
  font-weight: bold;
  margin: 0 0 0.2rem 38px;
  line-height: 1.4;
}

.post-body .stein-canvas {
  display: block;
  width: 100%;
  touch-action: none;
}

.post-body .stein-canvas-drag {
  cursor: grab;
}

.post-body .stein-canvas-drag:active {
  cursor: grabbing;
}

.post-body .stein-canvas:focus-visible {
  outline: 2px solid #4a6fa5;
  outline-offset: 2px;
}

.post-body .stein-readout {
  flex-basis: 100%;
  text-align: center;
  font-size: 0.9em;
  color: #555;
  margin: 0;
  font-variant-numeric: tabular-nums;
}

/* ── FIGURE: HERMITE POLYNOMIALS (multi-index post §4.1) ── */

.post-body .hermite-plots {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.25rem 0.75rem;
  margin: 1.4rem 0 0.4rem;
}

.post-body .hermite-panel {
  display: flex;
  flex-direction: column;
}

.post-body .hermite-title {
  font-size: 0.82em;
  text-align: center;
  margin: 0 0 0.2rem 30px; /* centre over the plot area, past the y-tick labels */
  min-height: 2.9em;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  line-height: 1.2;
}

.post-body .hermite-panel > svg {
  display: block;
  width: 100%;
  height: auto;
  margin-top: auto;
}

@media (max-width: 620px) {
  .post-body .hermite-plots {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 0.75rem;
  }
}

/* ── FIGURE: PANELS REPRODUCED FROM PAPERS, SIDE BY SIDE ── */
/* Each .paper-fig sets flex-grow to its image's aspect ratio so the images share a height. */

.post-body .paper-figs {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem 1.5rem;
  margin: 1.4rem 0 0.4rem;
}

.post-body .paper-fig {
  flex-basis: 0;
  min-width: 260px;
}

.post-body .paper-fig-title {
  font-size: 0.85em;
  font-weight: bold;
  text-align: center;
  line-height: 1.35;
  margin: 0 0 0.3rem;
}

.post-body .paper-fig img {
  width: 100%;
  margin: 0;
  border-radius: 0;
}
</style>

<script type="application/json" id="post-macros">{"\\E": "\\mathbb{E}", "\\norm": "\\left\\lVert #1 \\right\\rVert", "\\abs": "\\left\\lvert #1 \\right\\rvert", "\\qand": "\\quad\\text{and}\\quad"}</script>

## 1. Introduction
One of the key drivers behind the success of modern deep learning is the ability of deep neural networks, trained via variants of gradient descent, to learn sophisticated *features* from data. For example, convolutional networks trained on images of dogs and cats can encode both lower-level features such as edges and higher-level features like ears, while language models trained on text corpora can encode features such as semantic information or sentiment. This feature-learning ability is key to the modern paradigm of pretraining and finetuning -- pretraining on a large dataset leads to the model learning a diverse set of features, while finetuning extracts the features relevant to a specific task.

<figure class="post-figure">
<img src="intro_googlenet_feature_hierarchy.png" alt="Feature visualizations from successive layers of GoogLeNet: edges, textures, patterns, parts, and objects.">
<figcaption>From Olah et al. <span class="cite">[<a href="#ref-olah2017feature">1</a>]</span>: Feature visualizations from successive layers of GoogLeNet trained on ImageNet, progressing from edges and textures in early layers to object parts and whole objects in later layers.</figcaption>
</figure>

A fundamental open question in developing a scientific theory of deep learning is to understand precisely how features are learned by neural networks during training. In the field of mechanistic interpretability, prior work has made progress towards uncovering the features encoded in the weights of trained models. One goal of [learning mechanics](https://learningmechanics.pub/), however, will be to explain *how* these features emerge in the first place, and what role is played by the training data and optimization algorithm.

Making progress towards this question poses a few challenges. First, [it is not clear how one should define a "feature,"](https://learningmechanics.pub/what-is-a-feature/) or what it even means for a neural network to "learn" a feature well. Second, we'll want to start by studying a toy model where the learning dynamics are tractable, but which also captures the notion of a complex, nonlinear function depending on a simpler set of features.

In this post, I'll provide an overview of a simple yet fundamental model of feature learning: learning *multi-index models* with two-layer neural networks. A multi-index model is a function which takes as input a $d$-dimensional vector, but only depends on an $r$-dimensional projection of this input, where $r$ is much smaller than <span class="nowrap">$d$.</span> Formally, a multi-index model $f^*$ is a function of the form
$$
f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x}),
$$
where $\mathbf{x} \in \mathbb{R}^d$ is the input and $\mathbf{U} \in \mathbb{R}^{r \times d}$ is a projection matrix.{fn: Each direction in $\mathbf{U}$ is an "index," and the function $f^*$ depends on multiple of these directions, hence the name "multi-index."} Multi-index models are a useful proxy for understanding feature learning: since $f^*$ only depends on the input $\mathbf{x}$ through the low-dimensional projection <span class="nowrap">$\mathbf{U}\mathbf{x}$,</span> this low-dimensional projection is the "relevant feature" we may hope for the neural network to learn.

Over the past couple of years, significant progress has been made towards characterizing the learning dynamics of shallow neural networks trained on data generated by a multi-index model. These analyses have helped to explain how information about features gets encoded in the network weights, how these features help neural networks learn with fewer samples, and how properties of the data affect the difficulty of learning certain features. But even beyond feature learning, multi-index models have been useful in modeling a number of phenomena displayed by neural networks in practice, ranging from incremental learning to scaling laws.

I'll start by motivating why the multi-index model is a natural setting for understanding feature learning, and then summarize the key results and proof intuitions behind learning multi-index models with shallow neural networks. I'll conclude with a discussion of open directions I find particularly exciting.

## 2. Background: The NTK and its limitations
Before we get into multi-index models, I'll start by motivating why it can be helpful to assume a data generating process in the first place, and what some desiderata might be. To this end, it will be useful to understand how previous analyses of neural networks fall short when it comes to explaining feature learning. Some of the first convergence guarantees for neural networks were based on the *neural tangent kernel (NTK)* <span class="cite">[<a href="#ref-jacot2018neural">2</a>]</span> theory.

### 2.1. An overview of the NTK
Let us denote a neural network by <span class="nowrap">$f(\mathbf{x}; \boldsymbol{\theta})$,</span> where $\mathbf{x} \in \mathbb{R}^d$ is the input, $\boldsymbol{\theta} \in \mathbb{R}^{p}$ are the parameters, and $f(\cdot\,; \boldsymbol{\theta}) : \mathbb{R}^d \rightarrow \mathbb{R}$ is the function implemented by a neural network with parameters <span class="nowrap">$\boldsymbol{\theta}$.</span> For instance, if $f$ is a two-layer neural network with width <span class="nowrap">$m$,</span> then $\boldsymbol{\theta} = (\{a_i\}_{i \in [m]}, \{\mathbf{w}_i\}_{i \in [m]})$ is the collection of both the first and second layer weights, and the output of the network is defined as
$$
f(\mathbf{x}; \boldsymbol{\theta}) = \sum_{i=1}^m a_i \sigma(\langle \mathbf{w}_i, \mathbf{x} \rangle).
$$
The NTK theory posits that a neural network is well-approximated by its first-order Taylor expansion, or *linearization*, about the initialization. In particular, if $\boldsymbol{\theta}_0$ are the initial parameters, then the NTK approximation of the neural network $f$ is given by
$$
f(\mathbf{x}; \boldsymbol{\theta}) \approx \underbrace{f(\mathbf{x}; \boldsymbol{\theta}_0) + \langle \boldsymbol{\theta} - \boldsymbol{\theta}_0, \nabla_{\boldsymbol{\theta}} f(\mathbf{x}; \boldsymbol{\theta}_0)\rangle}_{f_{\mathrm{NTK}}(\mathbf{x}; \boldsymbol{\theta})}. \tag{1}
$$
While $f_{\mathrm{NTK}}$ is still a nonlinear function of the input <span class="nowrap">$\mathbf{x}$,</span> it is a *linear* function of the parameters <span class="nowrap">$\boldsymbol{\theta}$;</span> indeed, fitting a dataset with $f_{\mathrm{NTK}}$ is simply a kernel regression problem with fixed feature map <span class="nowrap">$\mathbf{x} \mapsto \nabla_{\boldsymbol{\theta}}f(\mathbf{x}; \boldsymbol{\theta}_0)$.</span>

The key principle behind the NTK theory is that for particular initializations and scaling regimes, the trajectory obtained by running gradient descent on $f$ remains close to the trajectory obtained by running gradient descent on <span class="nowrap">$f_{\mathrm{NTK}}$.</span> In order to prove that gradient descent on $f$ converges to a solution with small training error, it suffices to prove convergence for the linearized model <span class="nowrap">$f_{\mathrm{NTK}}$.</span> But since $f_{\mathrm{NTK}}$ is linear in the parameters <span class="nowrap">$\boldsymbol{\theta}$,</span> the loss is convex, which immediately implies convergence to a global minimizer of the training loss! This approach led to some of the first convergence guarantees for gradient descent on a variety of neural network architectures <span class="cite">[<a href="#ref-soltanolkotabi2018theoretical">3</a>,<a href="#ref-du2018gradient">4</a>,<a href="#ref-du2019gradient">5</a>]</span>.

### 2.2. The NTK is unable to capture feature learning
However, the NTK approach misses a key piece of the puzzle of how neural networks are actually trained in practice. Empirically, it has been observed that training a neural network with SGD outperforms training the equivalent NTK <span class="cite">[<a href="#ref-arora2019exact">6</a>,<a href="#ref-lee2020finite">7</a>]</span>. This discrepancy is due to the fact that the NTK proofs consider particular initialization and hyperparameter settings which ensure that the approximation in equation (1) holds throughout the entire training trajectory. This, however, implies that the parameters $\boldsymbol{\theta}$ move very little from their initialization <span class="nowrap">$\boldsymbol{\theta}_0$!</span> Settings under which the NTK approximation holds have thus been called the "lazy regime," as it is possible for a neural network to fit the training data with each neuron moving very little from its initialization <span class="cite">[<a href="#ref-chizat2019lazy">8</a>]</span>. Being in the lazy regime is viewed as an undesirable property of a neural network -- ideally some neuron moves nontrivially, and the overall neural network does more than simply act as a kernel method. 

These desiderata motivated the creation of muP, or the maximal-update parametrization <span class="cite">[<a href="#ref-yang2021tensor">9</a>]</span>, which is a specific initialization and hyperparameter scheme which guarantees that neurons move nontrivially.{fn: For a pedagogical discussion of muP and its derivation, see Yang et al. <span class="cite">[<a href="#ref-yang2023spectral">10</a>]</span>.} muP has been referred to as the "feature learning" parametrization, where here feature learning has been operationalized as neurons moving far from their initialization. Under muP, or the closely related "mean-field" parametrization, asymptotic convergence guarantees have been derived for two-layer neural networks <span class="cite">[<a href="#ref-mei2018meanfield">11</a>,<a href="#ref-chizat2018optimaltransport">12</a>]</span>, albeit requiring the network size $m$ or time $T$ required to train to convergence to grow exponentially in the dimension <span class="nowrap">$d$.</span>

Unfortunately, this muP/mean-field perspective isn't detailed enough to explain how neural networks actually learn features in practice. We would like a definition of feature learning which is stronger than simply requiring that the parameters move far from their initialization; we must understand how neural networks can actually recognize and encode the underlying structure present in the training data. Moreover, we also want to capture the fact that neural networks use these features to learn more efficiently! 

<!-- To make progress towards these questions, we will need to move beyond generic convergence guarantees, and aim to understand how neural networks learn on specific data distributions (rethink last sentence). -->


## 3. Learning multi-index models with two-layer neural networks
In order to make progress towards these questions, we will need to move beyond generic convergence guarantees, and aim to understand how neural networks learn when trained on data from specific distributions (i.e. for a choice of input distribution $\mathbf{x}$ and a target function $f^*$). To model feature learning, we will choose a target function $f^*$ which depends on some simple "features".

There are two particular notions of feature learning we will study, which go beyond the "parameters move far from initialization" viewpoint:

- **Mechanistic feature learning**: the simple "features" can be read out from the weights or activations of the trained neural network.
- **Statistical feature learning**: the number of samples needed for a neural network to learn $f^*$ via gradient descent is much smaller than alternate algorithms such as kernel methods. We will typically be interested in the asymptotic sample complexity when the input dimension $d$ is very large; this ends up being a convenient limit for establishing *statistical separations* between neural networks and kernel methods.{fn: This perspective is common in statistical learning theory and theoretical computer science, where one is typically interested in characterizing the asymptotic sample complexity or runtime as the size of the input grows.}

As we previously introduced, the class of target functions we will focus on are multi-index models, which are functions of the form
$$
f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x}). \tag{2}
$$
Here, $\mathbf{x} \in \mathbb{R}^d$ is the input, $\mathbf{U} \in \mathbb{R}^{r \times d}$ is a low-dimensional projection matrix, and $g : \mathbb{R}^r \rightarrow \mathbb{R}$ is the *link function*. The *rank* $r$ is typically assumed to be much smaller than the ambient dimension <span class="nowrap">$d$.</span> Multi-index models are useful in modeling feature learning, as there is a clear notion of a feature, which is the low-dimensional projection{fn: We will associate the feature with the matrix <span class="nowrap">$\mathbf{U}$,</span> the projection <span class="nowrap">$\mathbf{x} \mapsto \mathbf{U}\mathbf{x}$,</span> and the subspace spanned by the rows of $\mathbf{U}$ interchangeably.} <span class="nowrap">$\mathbf{x} \mapsto \mathbf{U}\mathbf{x}$.</span> If a learner can recognize that the target function only depends on the feature <span class="nowrap">$\mathbf{U}\mathbf{x}$,</span> it is substantially easier for it to learn the rest of the function, which has now reduced to the $r$-dimensional problem of learning <span class="nowrap">$g$.</span>

<figure class="post-figure">
<img src="section3_multi_index_model.png" alt="A multi-index model: a wide r by d matrix U multiplies a tall d-dimensional input x, producing a short r-dimensional feature Ux, which is passed to the link function g.">
<figcaption>A multi-index model <span class="nowrap">$f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x})$.</span> The matrix $\mathbf{U} \in \mathbb{R}^{r \times d}$ projects the $d$-dimensional input $\mathbf{x}$ down to the $r$-dimensional feature <span class="nowrap">$\mathbf{U}\mathbf{x}$,</span> and the link function $g$ depends on the input only through this feature.</figcaption>
</figure>

Concretely, we ask the following question.

> Consider a dataset of $n$ samples <span class="nowrap">$\mathcal{D} = \{(\mathbf{x}_i, y_i)\}_{i \in [n]}$,</span> where the $\mathbf{x}_i$ are sampled i.i.d. from <span class="nowrap">$\mathcal{N}(\mathbf{0}, \mathbf{I}_d)$,</span> the standard isotropic Gaussian in $d$ dimensions, and <span class="nowrap">$y_i = f^*(\mathbf{x}_i)$,</span> where $f^*$ is a multi-index model. If a neural network is trained on <span class="nowrap">$\mathcal{D}$,</span> how large does $n$ need to be to guarantee low test loss?

<details class="theorem-box remark-box">
<summary>Remark: On the Gaussian assumption</summary>

The standard Gaussian distribution $\mathcal{N}(\mathbf{0}, \mathbf{I}_d)$ is the "simplest" possible input distribution for the <span class="nowrap">$\mathbf{x}_i$,</span> and ensures the input distribution has no underlying structure. All the "feature learning" the network must perform is thus in recovering the subspace <span class="nowrap">$\mathbf{U}$.</span> As we will see later, this Gaussian assumption admits a harmonic decomposition and various symmetries that will be convenient for the analyses. See [Section 5](#sec-open-directions) for a discussion on moving beyond this Gaussian assumption.

</details>

### 3.1. The kernel lower bound
The first question we're interested in is: is feature learning actually needed to learn a multi-index model? While it intuitively makes sense that an algorithm which can extract the low-dimensional representation $\mathbf{U}$ will obtain a very good sample complexity, could this procedure potentially be implemented with a kernel method like the NTK? The answer to this question turns out to be no: kernel methods require a prohibitively large sample complexity to learn multi-index models.

<div class="theorem-box">

**Theorem 1** <span class="cite">[<a href="#ref-ghorbani2019limitations">13</a>,<a href="#ref-ghorbani2021linearized">14</a>,<a href="#ref-hsu2025dimension">15</a>]</span>, informal. Let $g$ be a degree $p$ polynomial. Any rotationally invariant kernel method{fn: When the input data is normalized to lie on the unit sphere, a rotationally invariant kernel depends only on the inner product: <span class="nowrap">$K(\mathbf{x}, \mathbf{x}') = h(\langle \mathbf{x}, \mathbf{x}'\rangle)$.</span> This is satisfied for common kernels such as the RBF kernel, or the NTK for isotropic initializations.} requires $\Omega(d^p)$ samples to learn the multi-index model <span class="nowrap">$f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x})$.</span>

</div>

The space of degree $\le p$ polynomials in $d$ dimensions has $\Theta(d^p)$ dimensions (or degrees of freedom), one for each monomial which can be constructed out of the $d$ coordinates <span class="nowrap">$(x_1, \dots, x_d)$.</span> Learning an arbitrary polynomial in $d$ dimensions would thus require a sample complexity of <span class="nowrap">$\Omega(d^p)$.</span> Kernel methods are unable to take advantage of the fact that multi-index models have additional low-rank structure, and simply treat them as an arbitrary polynomial, incurring the poor $d^p$ sample complexity. Altogether, this provides a statistical argument demonstrating that kernel methods are unable to perform feature learning.

### 3.2. Neural networks can learn features {#sec-one-step}
Neural networks, on the other hand, are capable of learning multi-index models with significantly fewer samples. The key phenomenon behind this sample complexity improvement is the following: *the gradient of the loss at initialization reveals the hidden subspace $\mathbf{U}$*. Below, we will provide some derivations of how exactly the learning dynamics are able to uncover the hidden feature. We emphasize that these derivations will be heuristic, and make a number of simplifying assumptions to help the exposition. We encourage the interested reader to check out the relevant papers for the full, rigorous arguments.

<details class="theorem-box remark-box">
<summary>Remark: On end-to-end learning guarantees</summary>

The goal of this section is to derive *end-to-end* guarantees for gradient-based learning algorithms. This means we may choose the initialization, learning rates, and other hyperparameters favorably, with the goal of proving that the output of the learning procedure has small loss. This can demonstrate the theoretical power of neural networks in learning various classes of functions. However, the hyperparameter choices here may differ from those made in practice, and proving learning guarantees for "vanilla" gradient descent is an interesting direction of future work; see [Section 5](#sec-open-directions) for more discussion.

</details>

#### 3.2.1. Warmup: single-index model {#sec-single-index}
We will begin by analyzing the dynamics of a neural network trained on a target which is a single-index model, i.e., <span class="nowrap">$r=1$.</span> In this case, the hidden subspace is simply a vector <span class="nowrap">$\mathbf{u} \in \mathbb{R}^d$;</span> the target function is thus of the form <span class="nowrap">$f^*(\mathbf{x}) = g(\mathbf{u}^\top \mathbf{x})$.</span>

Recall that our two-layer neural network is of the form
$$
f(\mathbf{x}; \boldsymbol{\theta}) = \sum_{i\in[m]} a_i \sigma(\langle \mathbf{w}_i, \mathbf{x} \rangle).
$$
Let's first consider the population (or infinite sample) loss; later, we'll see that the finite-sample trajectory approximates this population trajectory with relatively few samples. The population square loss is: 
$$
L(\boldsymbol{\theta}) := \E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}\left[(f(\mathbf{x}; \boldsymbol{\theta}) - f^*(\mathbf{x}))^2\right].
$$
By the chain rule, the gradient of $L$ with respect to some neuron $\mathbf{w}_i$ is given by
$$
\begin{aligned}
\nabla_{\mathbf{w}_i} L(\boldsymbol{\theta}) &= \nabla_{\mathbf{w}_i}\E_{\mathbf{x}}\left[(f(\mathbf{x}; \boldsymbol{\theta}) - f^*(\mathbf{x}))^2\right]\\
&= 2\E_{\mathbf{x}}\left[\nabla_{\mathbf{w}_i}f(\mathbf{x}; \boldsymbol{\theta}) (f(\mathbf{x}; \boldsymbol{\theta}) - f^*(\mathbf{x}))\right].
\end{aligned}
$$
First, one can show that at initialization, the output of the neural network $f(\mathbf{x}; \boldsymbol{\theta})$ is close to identically zero.{fn: Under muP or mean-field initializations, the second layer weights $a_i$ are mean zero and have standard deviation <span class="nowrap">$\asymp 1/m$.</span> Thus for any fixed <span class="nowrap">$\mathbf{x}$,</span> the Central Limit Theorem tells us that $f(\mathbf{x}; \boldsymbol{\theta})$ is a random variable with standard deviation <span class="nowrap">$1/\sqrt{m}$,</span> which converges to $0$ once the width $m$ is sufficiently large.} This implies that
$$
\nabla_{\mathbf{w}_i} L(\boldsymbol{\theta}) \approx -2\E_{\mathbf{x}}\left[\nabla_{\mathbf{w}_i}f(\mathbf{x}; \boldsymbol{\theta}) f^*(\mathbf{x})\right].
$$
Next, let's calculate the model gradient:
$$
\nabla_{\mathbf{w}_i} f(\mathbf{x}; \boldsymbol{\theta}) = a_i \sigma'(\langle \mathbf{w}_i, \mathbf{x} \rangle) \mathbf{x}.
$$
We will make the simplifying assumption that $\mathbf{w}_i$ is very small at initialization. This implies that <span class="nowrap">$\langle \mathbf{w}_i, \mathbf{x} \rangle \approx 0$,</span> and thus <span class="nowrap">$\sigma'(\langle \mathbf{w}_i, \mathbf{x} \rangle) \approx \sigma'(0)$.</span> Plugging back in to the formula for the gradient, we get that
$$
\nabla_{\mathbf{w}_i}L(\boldsymbol{\theta}) \approx -2a_i \sigma'(0)\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})].
$$
The gradient at initialization thus points in the direction of the vector <span class="nowrap">$\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})]$.</span>

The key mathematical observation is the following: since the distribution of $\mathbf{x}$ is rotationally invariant, and $f^*(\mathbf{x})$ depends only on the inner product <span class="nowrap">$\mathbf{x}^\top \mathbf{u}$,</span> the quantity $\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})]$ points in the direction of the vector <span class="nowrap">$\mathbf{u}$!</span>

<details class="theorem-box remark-box">
<summary>Derivation:</summary>

To see why, take any vector $\mathbf{v}$ which is orthogonal to <span class="nowrap">$\mathbf{u}$.</span> One then has
$$
\begin{align*}
\langle \mathbf{v}, \E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})] \rangle &= \E_{\mathbf{x}}[\langle \mathbf{x}, \mathbf{v}\rangle g( \langle \mathbf{x}, \mathbf{u} \rangle)]\\
&= \E_{\mathbf{x}}[\langle \mathbf{x}, \mathbf{v}\rangle] \E_{\mathbf{x}}[g(\langle \mathbf{x}, \mathbf{u}\rangle)]\\
&= 0,
\end{align*}
$$
where the penultimate equality uses the fact that since $\mathbf{u}$ and $\mathbf{v}$ are orthogonal, $\langle \mathbf{x}, \mathbf{u}\rangle$ and $\langle \mathbf{x}, \mathbf{v} \rangle$ are independent Gaussians.
</details>

The following figure shows a heatmap of $f^*(\mathbf{x})$ on the left, and the quantity $\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})]$ on the right.

<div class="stein-widget" id="stein-widget">
<div class="stein-panel">
<p class="stein-panel-title">&#40;a) Single-index model $f^*(\mathbf{x}) = g(\langle \mathbf{x}, \mathbf{u} \rangle)$</p>
<canvas class="stein-canvas stein-canvas-drag" data-panel="target" tabindex="0" role="img" aria-label="Heatmap of f*(x) = tanh(&lt;x, u&gt;) with a draggable arrow u. Use the arrow keys to rotate or resize u."></canvas>
</div>
<div class="stein-panel">
<p class="stein-panel-title">&#40;b) Contributions $\mathbf{x}f^*(\mathbf{x})$</p>
<canvas class="stein-canvas" data-panel="contrib" role="img" aria-label="Vector field x f*(x) weighted by the Gaussian density, with its average E[x f*(x)] drawn as a thick arrow parallel to u."></canvas>
</div>
<p class="stein-readout">$\mathbb{E}_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})] =$ <span data-readout="coef">0.00</span>$\,\mathbf{u}$ &nbsp;·&nbsp; $\|\mathbf{u}\| =$ <span data-readout="norm">0.00</span></p>
</div>

<p class="figure-caption">When <span class="nowrap">$f^*(\mathbf{x}) = g(\langle \mathbf{x}, \mathbf{u} \rangle)$,</span> the quantity $\mathbb{E}_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})]$ points in the direction of <span class="nowrap">$\mathbf{u}$.</span> Drag $\mathbf{u}$ in panel (a) to change its direction and length; here <span class="nowrap">$g = \tanh$.</span></p>

The exact constant of scaling is given by the following key lemma, called *Stein's Lemma*:

<div class="theorem-box">

**Lemma 1** (Stein's Lemma). For any differentiable function <span class="nowrap">$f : \mathbb{R}^d \rightarrow \mathbb{R}$,</span>
$$
\mathbb{E}_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[\mathbf{x}f(\mathbf{x})] = \mathbb{E}_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[\nabla f(\mathbf{x})].
$$

</div>

Applying Stein's Lemma to $f^*$ gives <span class="nowrap">$\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})] = \E_{\mathbf{x}}[\nabla f^*(\mathbf{x})] = \E_{\mathbf{x}}[g'(\langle \mathbf{x}, \mathbf{u} \rangle)] \mathbf{u}$.</span> Therefore as long as the quantity $\E_{\mathbf{x}}[g'(\langle \mathbf{x}, \mathbf{u} \rangle)]$ is nonzero, the gradient points in the direction of the hidden subspace (in this case, the direction $\mathbf{u}$). After one large population gradient step,{fn: With weight decay to remove the effect of the initialization.} all of the neurons will be pointing in the direction <span class="nowrap">$\mathbf{u}$,</span> and thus the neural network will have successfully learned this hidden feature!

#### 3.2.2. A learning guarantee for multi-index models {#sec-multi-index-one-step}
Let's now move on to multi-index models, and assume that <span class="nowrap">$f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x})$.</span> The previous derivation showed that the initial gradient of all neurons pointed in the same direction. For multi-index models, however, the neural network must recover many hidden directions, namely all of the directions in the span of <span class="nowrap">$\mathbf{U}$.</span> 

<!-- We thus must utilize higher-order terms in the expansion of <span class="nowrap">$\sigma$.</span> -->

Repeating our previous derivation, we can approximate the population gradient by
$$
\begin{align*}
\nabla_{\mathbf{w}_i} L(\boldsymbol{\theta}) &\approx -2\E_{\mathbf{x}}\left[\nabla_{\mathbf{w}_i}f(\mathbf{x}; \boldsymbol{\theta})f^*(\mathbf{x})\right]\\
&= -2a_i \E_{\mathbf{x}}[\sigma'(\langle \mathbf{w}_i, \mathbf{x}\rangle)\mathbf{x}f^*(\mathbf{x})].
\end{align*}
$$
Now, instead of approximating <span class="nowrap">$\sigma'(\langle \mathbf{w}_i, \mathbf{x}\rangle) \approx \sigma'(0)$,</span> we will *Taylor expand*{fn: This requires $\sigma$ to be twice-differentiable, but Damian et al. <span class="cite">[<a href="#ref-damian2022neural">16</a>]</span> generalize this argument to the ReLU activation.} $\sigma'$ to first order:
$$
\sigma'(\langle \mathbf{w}_i, \mathbf{x}\rangle) \approx \sigma'(0) + \sigma''(0)\langle \mathbf{w}_i, \mathbf{x} \rangle. \tag{3}
$$
Plugging this back into the formula for the population gradient, we get that
$$
\nabla_{\mathbf{w}_i} L(\boldsymbol{\theta}) \approx -2a_i\sigma'(0)\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})] - 2a_i\sigma''(0)\mathbb{E}_{\mathbf{x}}\left[f^*(\mathbf{x})\mathbf{x}\mathbf{x}^\top\right]\mathbf{w}_i.
$$

This first term is the same as what appeared in the single-index derivation. It points in the same direction -- parallel to the vector $\E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})]$ -- for every neuron, and so this term alone can't contain information about every direction in <span class="nowrap">$\mathrm{span}(\mathbf{U})$.</span> However, there is now an additional second term, which has the effect of rotating each neuron by the matrix <span class="nowrap">$\mathbf{M} = \mathbb{E}_{\mathbf{x}}[f^*(\mathbf{x})\mathbf{x}\mathbf{x}^\top]$.</span> It thus suffices to understand the structure of <span class="nowrap">$\mathbf{M}$.</span>

By a similar symmetry argument, under the assumption that <span class="nowrap">$\mathbb{E}[f^*(\mathbf{x})] = 0$,</span> since $f^*$ only depends on the projection of $\mathbf{x}$ onto the subspace spanned by <span class="nowrap">$\mathbf{U}$,</span> the matrix $\mathbf{M}$ must be a low-rank matrix with <span class="nowrap">$\mathrm{span}(\mathbf{M}) \subset \mathrm{span}(\mathbf{U})$.</span> 

<details class="theorem-box remark-box">
<summary>Informal derivation:</summary>

For any vector $\mathbf{v}$ with <span class="nowrap">$\mathbf{U}\mathbf{v} = 0$,</span> we have that
$$
\begin{align*}
\mathbf{v}^\top \mathbf{M} \mathbf{v} &= \E_{\mathbf{x}}[f^*(\mathbf{x})(\mathbf{x}^\top \mathbf{v})^2]\\
&= \E_{\mathbf{x}}[g(\mathbf{U}\mathbf{x})(\mathbf{x}^\top \mathbf{v})^2]\\
&= \E_{\mathbf{x}}[g(\mathbf{U}\mathbf{x})]\E[(\mathbf{x}^\top \mathbf{v})^2 ]\\
&= 0,
\end{align*}
$$
where the penultimate equality uses the fact that $\mathbf{U}\mathbf{x}$ and $\mathbf{v}^\top \mathbf{x}$ are independent Gaussians, and the final equality uses the assumption that <span class="nowrap">$\mathbb{E}_{\mathbf{x}}[f^*(\mathbf{x})] = 0$.</span>
</details>

Indeed, two applications of Stein's Lemma along with the product rule yield:
$$
\begin{align*}
\E_{\mathbf{x}}[f^*(\mathbf{x})\mathbf{x}\mathbf{x}^\top] &= \E_{\mathbf{x}}\left[\nabla_{\mathbf{x}}\left(f^*(\mathbf{x})\mathbf{x}\right)\right]\\
&= \E_{\mathbf{x}}[f^*(\mathbf{x})\cdot \mathbf{I} + \nabla f^*(\mathbf{x}) \mathbf{x}^\top]\\
&= \E_{\mathbf{x}}[\nabla^2 f^*(\mathbf{x})].
\end{align*}
$$

The matrix $\mathbf{M}$ thus simplifies as
$$
\begin{align*}
\mathbf{M} &= \E_{\mathbf{x}}\left[\nabla^2 f^*(\mathbf{x})\right]\\
&= \mathbf{U}^\top\E_{\mathbf{z} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_r)}[\nabla^2g(\mathbf{z})]\mathbf{U}.
\end{align*}
$$
$\mathbf{M}$ therefore has rank at most <span class="nowrap">$r$.</span> Moreover, under the non-degeneracy assumption that $\E_{\mathbf{z} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_r)}[\nabla^2g(\mathbf{z})]$ is full rank, $\mathbf{M}$ is exactly a rank $r$ matrix whose span coincides with that of <span class="nowrap">$\mathbf{U}$.</span> Since the neurons $\mathbf{w}_i$ were initialized randomly, these components of the gradient are *random vectors lying in the hidden subspace $\mathbf{U}$*. What the first population gradient step is doing is turning the first layer weights into random vectors in the hidden subspace; the neural network thus "encodes" the hidden feature $\mathbf{U}$ using random vectors in the span of <span class="nowrap">$\mathbf{U}$.</span>

Our heuristic derivation so far has focused on the population loss. Damian et al. <span class="cite">[<a href="#ref-damian2022neural">16</a>]</span> turn this derivation into an end-to-end finite-sample learning guarantee for multi-index models. Formally, they show the following:

<div class="theorem-box">

**Theorem 2** <span class="cite">[<a href="#ref-damian2022neural">16</a>]</span>. Let $f^*(\mathbf{x}) = g(\mathbf{U}\mathbf{x})$ be a multi-index model with rank <span class="nowrap">$r$,</span> and let $g$ be a degree $p$ polynomial. Assume that <span class="nowrap">$\E_{\mathbf{x}}[f^*(\mathbf{x})] = 0, \E_{\mathbf{x}}[\mathbf{x}f^*(\mathbf{x})] = 0$,</span>{fn: This can be achieved by a pre-processing step which fits and then subtracts out the linear component.} and $\E_{\mathbf{x}}[\nabla^2f^*(\mathbf{x})]$ has rank <span class="nowrap">$r$.</span> There exists a gradient-based learning algorithm{fn: The learning algorithm is a single gradient step on the first layer with large learning rate and weight decay, followed by training the second layer with small learning rate until convergence. Dependencies on the width and condition number of $\mathbf{M}$ are hidden.} which with $n \gtrsim d^2r + dr^p/\varepsilon^2$ samples obtains a test loss of <span class="nowrap">$\varepsilon$.</span>

</div>

The missing ingredients needed to get the sample complexity guarantee in Theorem 2 are the following:

1. The derivation calculates the gradients with respect to the population loss <span class="nowrap">$L(\boldsymbol{\theta})$.</span> However, we are actually interested in analyzing gradient descent on the *empirical* loss over $n$ samples <span class="nowrap">$\hat L(\boldsymbol{\theta}) = \frac{1}{n}\sum_{i=1}^n(f(\mathbf{x}_i; \boldsymbol{\theta}) - f^*(\mathbf{x}_i))^2$.</span> We need to show that, for $n$ sufficiently large, the empirical gradients concentrate around their population counterparts. It actually suffices to only show that the empirical estimate of the $\mathbf{M}$ matrix, <span class="nowrap">$\mathbf{\hat M} := \frac{1}{n}\sum_{i=1}^n f^*(\mathbf{x}_i) \mathbf{x}_i\mathbf{x}_i^\top$,</span> concentrates close to <span class="nowrap">$\mathbf{M}$;</span> this requires a relatively mild sample complexity of <span class="nowrap">$n \gtrsim d^2r$.</span>
2. While this shows that the first gradient step can recover the hidden subspace <span class="nowrap">$\mathbf{U}$,</span> we've still not proven that GD can learn the target $f^*$ with low test error. However, since after the first gradient step the first layer weights are random vectors in the span of <span class="nowrap">$\mathbf{U}$,</span> the map $\mathbf{x} \mapsto \sigma(\mathbf{W}^{(1)}\mathbf{x})$ is a random feature map restricted to the hidden subspace <span class="nowrap">$\mathbf{U}$.</span> It thus suffices to keep $\mathbf{W}^{(1)}$ fixed and train the second layer weights $\mathbf{a}$ to convergence. This reduces to a kernel regression problem, but in <span class="nowrap">$r$,</span> rather than <span class="nowrap">$d$,</span> dimensions, and thus the sample complexity required to fit $f^*$ to $\varepsilon$ error scales as <span class="nowrap">$dr^p/\varepsilon^2$.</span>
3. On a technical note, one must rigorously control the various error terms from the approximations $f(\mathbf{x}; \boldsymbol{\theta}) \approx 0$ and equation (3).

Point 2 above leads to the interesting perspective that neural networks act as an *adaptive kernel method*; gradient descent learns a subspace on which a kernel method is applied. We'll discuss this viewpoint further in [Section 5](#sec-open-directions).

Altogether, we've shown that when the labels are generated by a multi-index model with hidden feature <span class="nowrap">$\mathbf{U}\mathbf{x}$,</span> gradient descent is able to learn this feature by storing the hidden subspace $\mathbf{U}$ in the first layer weights (our mechanistic notion of feature learning). As a result, neural networks are able to learn multi-index models in $d^2r + dr^p$ samples, significantly fewer than the $d^p$ samples required by kernel methods (our statistical notion of feature learning). This illustrates the adaptivity of neural networks trained via gradient descent: while kernel methods were unable to adapt to the low-dimensionality of <span class="nowrap">$f^*$,</span> two-layer networks are, and can thus learn much more efficiently.

<figure class="post-figure">
<img src="section3_mean_field_vs_ntk_neurons_a0.1.gif" alt="Two layer neural networks trained on a multi-index model with r=2 and p=4, comparing train/test loss and neuron alignment in the mean-field and NTK regimes.">
<figcaption>Two-layer neural networks trained via full-batch gradient descent on a multi-index model with $r=2$ and <span class="nowrap">$p=4$.</span> The input dimension is $d=32$ and the sample size is <span class="nowrap">$n=4096$.</span> (a) Train and test loss of a neural network in the mean-field regime versus NTK regime. The mean-field network obtains low test loss, while the NTK network interpolates the data without decreasing test loss (statistical feature learning). (b) Projection of each neuron in the mean-field network onto the two hidden directions. Neurons converge to the two-dimensional hidden subspace (mechanistic feature learning). (c) In the NTK regime, most neurons move very little from their initialization.</figcaption>
</figure>

## 4. Modeling deep learning phenomena with multi-index models
In the previous section, we saw how two-layer neural networks could efficiently learn certain kinds of multi-index models by first learning a low-dimensional feature. Next, we'll study the dynamics of neural networks trained on other families of multi-index models, and show how this can shed light on various deep learning phenomena.

### 4.1. Beyond non-degeneracy: learning hard functions
Multi-index models give us a lens to understand how properties of the target function affect the difficulty of learning. 

In the prior section, we made the non-degeneracy assumption that the matrix $\mathbf{M} = \E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[\nabla^2 f^*(\mathbf{x})]$ was rank exactly <span class="nowrap">$r$.</span> There are, however, some natural functions where this condition is violated. Consider the following *Gaussian parity* function:
$$
f^*(\mathbf{x}) = x_1x_2x_3x_4.
$$
A simple calculation yields
$$
\nabla^2f^*(\mathbf{x}) = \begin{bmatrix} 0 & x_3x_4 & x_2x_4 & x_2x_3 \\ x_3x_4 & 0 & x_1x_4 & x_1x_3\\ x_2x_4 & x_1x_4 & 0 & x_1x_2 \\ x_2x_3 & x_1x_3 & x_1x_2 & 0\end{bmatrix},
$$
and thus <span class="nowrap">$\mathbf{M} = 0$.</span> In such a setting, how many samples are needed to learn?

Before tackling the Gaussian parity, we'll start with the simplest case of a single-index model: <span class="nowrap">$f^*(\mathbf{x}) = g(\mathbf{u}^\top \mathbf{x})$,</span> for a unit vector <span class="nowrap">$\mathbf{u}$.</span> Here, the non-degeneracy assumption reduces to the condition that <span class="nowrap">$\E_{z \sim \mathcal{N}(0, 1)}[g''(z)] \neq 0$.</span> 

In order to characterize the complexity of learning, we'll need to take a brief detour into Gaussian space and the Hermite polynomials.

#### 4.1.1. Gaussian space and Hermite polynomials
Since the input distribution is the isotropic Gaussian, it will be natural to work with the function space <span class="nowrap">$L^2(\mathbb{R}, \mu)$,</span> the space of square-integrable functions with respect to the Gaussian measure <span class="nowrap">$\mu = \mathcal{N}(0, 1)$.</span> This is an infinite-dimensional vector space (i.e., a *Hilbert space*), where the vectors are actually functions <span class="nowrap">$f: \mathbb{R} \rightarrow \mathbb{R}$.</span> Similar to how inner products and norms are defined on vectors in <span class="nowrap">$\mathbb{R}^d$,</span> we can define inner products and norms between functions $f, g \in L^2(\mathbb{R}, \mu)$ as follows (for ease of notation, we'll write $L^2$ instead of $L^2(\mathbb{R}, \mu)$):
$$
\begin{aligned}
\langle f, g \rangle_{L^2} &:= \mathbb{E}_{z \sim \mu}[f(z)g(z)]\\
\norm{f}^2_{L^2} &:= \mathbb{E}_{z \sim \mu}[f(z)^2].
\end{aligned}
$$
The *Hermite polynomials* $\{h_k\}_{k \ge 0}$ are a sequence of polynomials, where $h_k$ is a degree $k$ polynomial, which form an orthonormal basis of <span class="nowrap">$L^2(\mathbb{R}, \mu)$.</span> What this means is that, for any <span class="nowrap">$j \neq k$,</span>
$$
\mathbb{E}_{z \sim \mu}[h_j(z)h_k(z)] = 0 \qand \mathbb{E}_{z \sim \mu}[h_j(z)^2] = 1.
$$
Here are the first few Hermite polynomials:

<div class="hermite-plots" id="hermite-plots">
<div class="hermite-panel">
<p class="hermite-title">$h_0(z) = 1$</p>
<svg data-k="0" role="img" aria-label="Plot of h_0(z) = 1, a constant function."></svg>
</div>
<div class="hermite-panel">
<p class="hermite-title">$h_1(z) = z$</p>
<svg data-k="1" role="img" aria-label="Plot of h_1(z) = z for z from -3 to 3."></svg>
</div>
<div class="hermite-panel">
<p class="hermite-title">$h_2(z) = \dfrac{z^2 - 1}{\sqrt{2}}$</p>
<svg data-k="2" role="img" aria-label="Plot of h_2(z) = (z^2 - 1)/sqrt(2), a parabola with minimum at z = 0."></svg>
</div>
<div class="hermite-panel">
<p class="hermite-title">$h_3(z) = \dfrac{z^3 - 3z}{\sqrt{6}}$</p>
<svg data-k="3" role="img" aria-label="Plot of h_3(z) = (z^3 - 3z)/sqrt(6), a cubic with three real roots."></svg>
</div>
</div>

<p class="figure-caption">The Hermite polynomials <span class="nowrap">$h_0, h_1, h_2, h_3$.</span></p>

Since the Hermite polynomials form a basis, the link function $g$ admits a Hermite decomposition:
$$
g(z) = c_0 h_0(z) + c_1 h_1(z) + c_2 h_2(z) + \cdots = \sum_{k \ge 0}c_k h_k(z), \tag{4}
$$
where the coefficients $c_k$ are the inner products between $g$ and the basis functions
$$
c_k := \langle g, h_k \rangle_{L^2} = \E_{z \sim \mu}[g(z)h_k(z)].
$$
Analogous to Lemma 1, the $c_k$ can also be expressed in terms of the derivatives of <span class="nowrap">$g$:</span>
$$
c_k = \frac{1}{\sqrt{k!}}\E_{z \sim \mu}[g^{(k)}(z)].
$$

The $k$th Hermite polynomial $h_k$ is the degree $k$ polynomial which is uncorrelated with all degree $<k$ polynomials. As such, the coefficient $c_k$ can be interpreted as the size of the "degree $k$ component" present in the link function <span class="nowrap">$g$.</span> The non-degeneracy assumptions in [Section 3.2](#sec-one-step) correspond to the terms $c_1$ or $c_2$ being nonzero; in other words, that $g$ has a nonzero linear or quadratic component. The non-degeneracy assumption is thus requiring there to be sufficient signal in the lower-order terms of $g$ which reveal the hidden direction <span class="nowrap">$\mathbf{u}$.</span>

#### 4.1.2. The information exponent {#sec-inf-exp}
We want to understand what happens to the learning dynamics when the lower-order terms in (4), the Hermite decomposition of the link function <span class="nowrap">$g$,</span> are zero. For simplicity, let's focus on the case where the learner network is itself a single-index model (equivalently, a neural network with width $m=1$):
$$
f(\mathbf{x}; \mathbf{w}) = \sigma(\mathbf{w}^\top \mathbf{x}).
$$
We will also assume the target is *well-specified*: the activation function $\sigma$ is equal to the link function <span class="nowrap">$g$.</span>

Let's begin by calculating the population loss for an arbitrary unit vector $\mathbf{w}${fn: Since we're restricting $\mathbf{w}$ to be a unit vector, to make this fully rigorous one needs to analyze the dynamics of *spherical gradient descent*, where the gradient update gets projected back to the unit sphere.}:
$$
\begin{aligned}
L(\mathbf{w}) &= \E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}\left[(g(\mathbf{w}^\top \mathbf{x}) - g(\mathbf{u}^\top \mathbf{x}))^2\right]\\
&= 2\norm{g}^2_{L^2} - 2\E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[g(\mathbf{w}^\top \mathbf{x})g(\mathbf{u}^\top \mathbf{x})]\\
&= 2\norm{g}^2_{L^2} - 2\sum_{j, k}c_jc_k\E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[h_j(\mathbf{w}^\top \mathbf{x})h_k(\mathbf{u}^\top \mathbf{x})].
\end{aligned}
$$
To calculate this expectation, we will utilize another property of Hermite polynomials, which generalizes the orthogonality formula to correlated Gaussians:
<div class="theorem-box">

**Lemma 2** (Inner product of correlated Hermite polynomials). For any unit vectors <span class="nowrap">$\mathbf{u}, \mathbf{w}$,</span> 
$$
\E_{\mathbf{x} \sim \mathcal{N}(\mathbf{0}, \mathbf{I}_d)}[h_j(\mathbf{w}^\top \mathbf{x})h_k(\mathbf{u}^\top \mathbf{x})] = \begin{cases}
\langle \mathbf{u}, \mathbf{w} \rangle^k & j=k\\
0 & j \neq k
\end{cases}. \tag{5}
$$
</div>
Applying Lemma 2, the loss simplifies to
$$
L(\mathbf{w}) = 2\norm{g}^2_{L^2} - 2\sum_{k \ge 0}c_k^2\langle \mathbf{u}, \mathbf{w} \rangle^k,
$$
and thus the gradient is
$$
\nabla_{\mathbf{w}} L(\mathbf{w}) = -2\mathbf{u} \sum_{k \ge 1}c_k^2k \langle \mathbf{u}, \mathbf{w}\rangle^{k-1}.
$$

As in our previous analysis of single-index models, we again see that the population gradient is exactly aligned with the true direction <span class="nowrap">$\mathbf{u}$.</span> However, the magnitude of this gradient depends on the Hermite decomposition of <span class="nowrap">$g$.</span> 

The vector $\mathbf{u}$ is a fixed unit vector, while $\mathbf{w}$ is a random unit vector sampled uniformly over the sphere at initialization. As a result, the quantity $|\langle \mathbf{u}, \mathbf{w} \rangle|$ is on the order of <span class="nowrap">$d^{-1/2}$.</span> 

<details class="theorem-box remark-box">
<summary>Explanation</summary>

Consider the random variable <span class="nowrap">$Z = \langle \mathbf{u}, \mathbf{w} \rangle$.</span> The vector $\mathbf{w}$ has covariance <span class="nowrap">$\frac{1}{d}\mathbf{I}$,</span> and thus $$\E[Z^2] = \E[\mathbf{u}^\top \mathbf{w}\mathbf{w}^\top \mathbf{u}] = \frac{\mathbf{u}^\top \mathbf{I} \mathbf{u}}{d} = \frac{1}{d}.$$ $|Z|$ is therefore typically on the order of <span class="nowrap">$1/\sqrt{d}$.</span>
</details>


The $k$th term in the gradient therefore scales as <span class="nowrap">$d^{-(k-1)/2}$.</span> As a result, the size of the gradient is dominated by the first nonzero term in the Hermite expansion of <span class="nowrap">$g$.</span> This first nonzero term is called the *information exponent* <span class="cite">[<a href="#ref-arous2021online">17</a>]</span>:

<div class="theorem-box">

**Definition 1.** For a function $\sigma$ with Hermite decomposition <span class="nowrap">$\sigma = \sum_{k \ge 0}c_k h_k$,</span> the *information exponent* of $\sigma$ is defined as <span class="nowrap">$k^* := \min\{k \ge 1 : c_k \neq 0\}$.</span>

</div>

Putting everything together, the magnitude of the gradient at initialization scales as <span class="nowrap">$\norm{\nabla_{\mathbf{w}} L(\mathbf{w})} \asymp d^{-\frac{k^* - 1}{2}}$.</span> Finally, since the finite-sample gradient concentrates at the rate{fn: While scalar averages concentrate at $1/\sqrt{n}$ rates, $d$ dimensional vectors typically have $\sqrt{d/n}$ concentration.} <span class="nowrap">$\sqrt{d/n}$,</span> in order for the true gradient signal to overpower the finite-sample noise one must take <span class="nowrap">$\sqrt{d/n} \ll d^{-\frac{k^*-1}{2}}$,</span> or <span class="nowrap">$n \gg d^{k^*}$.</span> The complexity of learning is thus determined by the information exponent!

Altogether, the information exponent characterizes the geometry of the loss landscape at initialization -- a larger information exponent corresponds to a flatter loss landscape near the "equator" (i.e., the region where $\langle \mathbf{u}, \mathbf{w} \rangle \approx 0$), which increases the number of samples required to learn. 

### 4.2. Online SGD: emergence {#sec-online-sgd}
So far, the learning algorithm we've studied is full-batch gradient descent. In practice, however, one usually trains a neural network using online SGD with a constant batch size. For learning a single-index model, online SGD with a batch size of 1 samples a new input $\mathbf{x}_t$ at each time step, and updates the weights $\mathbf{w}_t$ as
$$
\mathbf{w}_{t+1} = \mathbf{w}_t - \eta \nabla_{\mathbf{w}}\left(g(\mathbf{w}_t^\top \mathbf{x}_t) - g(\mathbf{u}^\top \mathbf{x}_t)\right)^2.
$$
As in the full-batch setting, a similar picture emerges here for online SGD, where the information exponent characterizes the difficulty of learning.

While the expectation of the gradient at each time step points in the direction <span class="nowrap">$\mathbf{u}$,</span> since the batch size is one, the empirical gradient has very little correlation with $\mathbf{u}$ and is dominated by noise. This causes the initial stage of SGD to be a long plateau -- the iterate $\mathbf{w}_t$ stays close to the equator (i.e., $\langle \mathbf{w}_t, \mathbf{u}\rangle$ stays close to $d^{-1/2}$), while the loss stays near its initial value. Eventually, however, after very many gradient steps, the noise terms average out and the signal in the gradients compounds, causing the iterates to escape the equator and rapidly converge to <span class="nowrap">$\mathbf{u}$.</span> Ben Arous et al. <span class="cite">[<a href="#ref-arous2021online">17</a>]</span> show that $\tilde\Theta(d^{k^* - 1})$ samples{fn: This is a factor of $d$ improvement over the sample complexity required to recover $\mathbf{u}$ in a single step, and is due to a refined martingale concentration technique.} (or equivalently time steps) are sufficient for learning a single-index model with information exponent <span class="nowrap">$k^*$.</span> 

Qualitatively, the learning dynamics follow an *emergent* learning curve: a long plateau phase of length $\tilde \Theta(d^{k^* - 1})$ is followed by a rapid descent phase of length <span class="nowrap">$\Theta(d)$:</span>

<figure class="post-figure">
<img src="section4_single_index_plateau.gif" alt="Learning curve for the single-index model h_4(<u,x>) via online SGD, showing a long plateau followed by a sharp transition.">
<figcaption>Learning the single-index model $f^*(\mathbf{x}) = h_4(\langle \mathbf{u}, \mathbf{x}\rangle)$ via online SGD. The loss curve exhibits a long plateau as the iterate $\mathbf{w}_t$ escapes the high-entropy equator, followed by a sharp transition as $\mathbf{w}_t$ converges to <span class="nowrap">$\mathbf{u}$.</span></figcaption>
</figure>

While this proof sketch was for the setting where the learner is itself a single-index model, similar proof techniques hold when the learner is a two-layer ReLU network <span class="cite">[<a href="#ref-bietti2022learning">18</a>]</span> under a two-stage learning procedure where in the first stage all first-layer neurons converge to the direction <span class="nowrap">$\mathbf{u}$,</span> and in the second stage the second-layer weights are trained to fit the link function.


### 4.3. Staircase functions: incremental learning and saddle-to-saddle dynamics {#sec-staircase}
While for single-index models the information exponent governs the difficulty of learning via SGD, for multi-index models, the picture can become more complicated. When there are multiple directions in the target subspace which must be recovered, some of these may be easy (i.e., have correlation with low-degree polynomials), while others might be hard.

Let's return to our example Gaussian parity function
$$
f^*(\mathbf{x}) = x_1x_2x_3x_4.
$$
This is a multi-index model with rank <span class="nowrap">$r=4$.</span> One can check that $f^*$ is orthogonal to all polynomials of degree 3 or fewer.{fn: It suffices to consider monomials, which can depend on at most 3 of <span class="nowrap">$x_1, x_2, x_3, x_4$.</span>} As such, $f^*$ requires $\tilde \Omega(d^3)$ samples to be learned via online SGD.{fn: This is by analogy to the information exponent 4 setting in the prior section, but is made rigorous for multi-index models in Abbe et al. <span class="cite">[<a href="#ref-abbe2023sgd">19</a>]</span>.}

Let us compare this to the following target, which is called a *staircase function*:
$$
f_{\mathrm{staircase}}^*(\mathbf{x}) = x_1 + x_1x_2 + x_1x_2x_3 + x_1x_2x_3x_4.
$$

$f_{\mathrm{staircase}}^*$ contains lower-order information which it is possible to learn in fewer samples. Indeed, from [Section 3.2.1](#sec-single-index), we know that in $\Theta(d)$ samples, a neural network can learn the first-order term
$$
\mathbb{E}_{\mathbf{x}}[\mathbf{x} f_{\mathrm{staircase}}^*(\mathbf{x})] = \mathbf{e}_1.
$$
But what about the remainder of the directions in the hidden subspace?

Quite surprisingly, Abbe et al. <span class="cite">[<a href="#ref-abbe2023sgd">19</a>]</span> show that neural networks can utilize the easy directions in order to learn the hard directions in much fewer samples. For <span class="nowrap">$f_{\mathrm{staircase}}^*$,</span> once the direction $\mathbf{e}_1$ has been learned, the "missing" component that remains to be learned is
$$
f^{(1)}(\mathbf{x}) := x_2 + x_2x_3 + x_2x_3x_4.
$$
The first-order term of this missing component is
$$
\mathbb{E}_{\mathbf{x}}[\mathbf{x} f^{(1)}(\mathbf{x})] = \mathbf{e}_2.
$$
It turns out that once a neural network has learned <span class="nowrap">$\mathbf{e}_1$,</span> it can then recover the direction $\mathbf{e}_2$ in another $\Theta(d)$ samples. This entire procedure proceeds sequentially; once $\mathbf{e}_2$ is learned, the network is able to learn <span class="nowrap">$\mathbf{e}_3$,</span> and then finally <span class="nowrap">$\mathbf{e}_4$.</span> The total sample complexity is $\Theta(d)$ -- far smaller than the $\Theta(d^3)$ sample complexity required to learn the high-degree monomial <span class="nowrap">$x_1x_2x_3x_4$!</span> The learning dynamics thus proceed as a *staircase*, with the lower-order terms acting as stepping stones which aid in the learning of the higher-order terms.{fn: See Dandi et al. <span class="cite">[<a href="#ref-dandi2024two">20</a>]</span> for a fine-grained characterization of which directions can be learned via multiple steps of GD.} 

<figure class="post-figure">
<img src="section4_staircase_vs_parity_m512_simple.gif" alt="Neural networks learn the staircase function much more efficiently than the parity function.">
<figcaption>&#40;a) Neural networks can learn the staircase function $f^*(\mathbf{x}) = x_1 + x_1x_2 + x_1x_2x_3 + x_1x_2x_3x_4$ much more efficiently than the parity function <span class="nowrap">$f^*(\mathbf{x}) = x_1x_2x_3x_4$.</span> (b) Each coefficient in the staircase is learned one at a time, with the lower-order terms aiding in the learning of the higher-order terms.</figcaption>
</figure>

This staircase picture is one example of the more general *incremental learning* phenomenon -- learning components of a function in order of increasing difficulty -- displayed by neural networks in practice. Moreover, it demonstrates the simplest example of how neural networks can learn *hierarchical structure,* where low order terms aid in the learning of high order terms. See [Section 5](#sec-open-directions) for more discussion and open questions on learning hierarchical targets.

Abbe et al. <span class="cite">[<a href="#ref-abbe2023sgd">19</a>]</span> also study a more general family of multi-index models, and introduce the *leap complexity*, which generalizes the information exponent by quantifying the maximum "leap" in degree that must be made in order to learn another direction in the hidden subspace. For example, for sums of monomials of the form
$$
f^*(\mathbf{x}) = x_1 \cdots x_{P_1} + x_1 \cdots x_{P_2} + \dots + x_1 \cdots x_{P_L},
$$
where <span class="nowrap">$P_1 < P_2 < \cdots < P_L$,</span> the size of the $l$th leap is <span class="nowrap">$D_l := P_l - P_{l-1}$,</span> and the leap complexity is defined as <span class="nowrap">$\max_l D_l$.</span> Abbe et al. <span class="cite">[<a href="#ref-abbe2023sgd">19</a>]</span> show that a variant of SGD{fn: Specifically, layerwise training with a variant of SGD which depends on the basis of the staircase.} will learn this function by learning each monomial one at a time, and where the $l$th monomial is learned with a sample complexity of <span class="nowrap">$\Theta(d^{\max(D_l - 1, 1)})$.</span> 

From the perspective of the optimization landscape, the training of high leap complexity functions exhibits *saddle-to-saddle* dynamics -- the $l$th saddle corresponds to the neural network having learned the first $l$ monomials, at which point the loss will plateau for a length of time proportional to $d^{D_{l+1} - 1}$ until the $(l+1)$th monomial is learned. This is analogous to saddle-to-saddle dynamics exhibited in simpler models such as [deep linear networks](https://learningmechanics.pub/deep-linear-nets/) <span class="cite">[<a href="#ref-jacot2021saddle">21</a>,<a href="#ref-pesme2023saddle">22</a>]</span>, and captures the stepwise learning dynamics [exhibited by deep neural networks in practice](https://learningmechanics.pub/openquestions/stepwise-learning/).

This leap complexity and saddle-to-saddle picture is generalized to arbitrary multi-index models in Bietti et al. <span class="cite">[<a href="#ref-bietti2025learning">23</a>]</span>. While their analysis is focused on the population gradient flow and an idealized "two-timescale" learning procedure, they demonstrate how the learning of a multi-index model proceeds through a sequence of saddles corresponding to sequentially learning directions in the hidden subspace, where the time required to escape each saddle scales with its corresponding leap. However, a finite-sample convergence result for learning multi-index models under "standard" training conditions remains open.

### 4.4. Scaling laws
Multi-index models can also be used to model the existence of neural scaling laws. As neural networks are scaled up in compute, they exhibit two seemingly contradictory phenomena -- individual task performances exhibit sharp transitions, while the overall loss follows a smooth, power-law decay. 

<div class="paper-figs">
<div class="paper-fig" style="flex-grow: 1.147">
<p class="paper-fig-title">&#40;a) Scaling law (overall loss)</p>
<img src="section4_scaling_law_kaplan.png" alt="Test loss of language models versus training compute on log-log axes. Many individual training curves are lower-bounded by a straight-line power law L = (C_min / 2.3e8)^-0.050.">
</div>
<div class="paper-fig" style="flex-grow: 1.455">
<p class="paper-fig-title">&#40;b) Emergence (individual tasks)</p>
<img src="section4_emergence_wei.png" alt="Few-shot accuracy of LaMDA and GPT-3 on modular arithmetic and BLEU on IPA transliteration versus training FLOPs. Performance stays near the random baseline until about 10^22 FLOPs, then rises sharply.">
</div>
</div>

<p class="figure-caption">Scaling laws versus emergence in large language models. (a) The test loss decreases smoothly as a power law in training compute (left panel of Figure 1 in Kaplan et al. <span class="cite">[<a href="#ref-kaplan2020scaling">24</a>]</span>). (b) Performance on individual tasks stays near random until a critical threshold, then rises sharply (panels A and B of Figure 2 in Wei et al. <span class="cite">[<a href="#ref-wei2022emergent">25</a>]</span>).</p>

To reconcile this, Michaud et al. <span class="cite">[<a href="#ref-michaud2023quantization">26</a>]</span> proposed the [*quantization hypothesis*](https://learningmechanics.pub/quanta/). This posits that neural network dynamics consist of a sequence of discrete quanta whose learning curves exhibit sharp transitions; however, since there are many such quanta and these phase transitions occur at different timescales, the overall loss decays smoothly. 

Ren et al. <span class="cite">[<a href="#ref-ren2025emergence">27</a>]</span> prove that precisely this picture occurs when the target function is a sum of single-index models $f^*(\mathbf{x}) = \sum_{p=1}^P a_p \sigma(\langle \mathbf{w}_p, \mathbf{x} \rangle)$ -- or a two-layer neural network -- with a high information exponent activation. In [Section 4.2](#sec-online-sgd), we saw that the learning curve for a single-index model exhibited a long plateau followed by a rapid descent. Ren et al. <span class="cite">[<a href="#ref-ren2025emergence">27</a>]</span> show that when the two-layer neural network is learned via online SGD, the loss curve for each individual neuron exhibits a sharp transition at a time proportional to <span class="nowrap">$1/a_p$.</span> However, since the overall loss aggregates many neurons, when the second-layer weights follow a power-law the population loss also follows a smooth, power-law decay. The individual neurons are thus precisely the discrete quanta!

<figure class="post-figure">
<img src="section_emergence_online_sgd_d512.gif" alt="Learning an additive model with online SGD">
<figcaption>Learning a two-layer neural network ($d = P = 512, \sigma = h_4$ with second layer weights $a_p \propto p^{-0.8}$) with online SGD. (a) The learning curve of each individual neuron exhibits a sharp transition (emergence). (b) The juxtaposition of many emergent learning curves at different timescales leads to a power-law decay in the population loss.</figcaption>
</figure>

### 4.5. Further extensions & generalizations {#sec-further-extensions}
**Boolean data.** In this post, we focused on the case where the input distribution is the isotropic Gaussian. A similar picture emerges when the inputs are drawn uniformly from the *Boolean hypercube* $\{\pm1\}^d$ (i.e., each coordinate is sampled independently from $\mathrm{Unif}(\{-1, 1\})$). Here, the canonical hard learning problem is the *$k$-sparse parity* function. The $k$-sparse parity selects some hidden subset $S \subset [d]$ of size <span class="nowrap">$k$,</span> and defines
$$
f^*(\mathbf{x}) = \prod_{i \in S} x_i.
$$
The parameter $k$ acts analogously to both the rank (i.e., the size of the sparse subset the target depends on) and the information exponent (the lowest degree polynomial which has nonzero correlation with the target). In order to learn <span class="nowrap">$f^*$,</span> a neural network must learn to recover the hidden sparse subset <span class="nowrap">$S$.</span>

Barak et al. <span class="cite">[<a href="#ref-barak2022hidden">28</a>]</span> show that a two-layer neural network with width $\Theta(2^k)$ trained via layerwise SGD can learn the $k$-sparse parity task with a sample complexity of <span class="nowrap">$d^{O(k)}$.</span>{fn: Kernel methods also succeed in $\Theta(d^k)$ samples, yet must have a size (i.e., feature dimension) of $\Theta(d^k)$ as well; the advantage of neural networks in the feature learning regime is that they require a significantly smaller width.} The learning dynamics behave similarly to the multi-index setting -- during the first stage, the first layer weights learn to encode the hidden subset <span class="nowrap">$S$,</span> and in the second stage, the second layer weights converge to implement <span class="nowrap">$f^*$.</span>

The staircase phenomenon described in [Section 4.3](#sec-staircase) holds as well. Abbe et al. <span class="cite">[<a href="#ref-pmlr-v178-abbe22a">29</a>]</span> show that for Boolean staircase functions of the form
$$
f^*(\mathbf{x}) = x_1 + x_1x_2 + \dots + x_1x_2\cdots x_k,
$$
SGD gradually learns the support $\{1, \dots, k\}$ and only needs $\Theta(d)$ samples to learn each individual coordinate, thus requiring only $\Theta(d)$ total samples to learn the entire target.

**Lower bounds and optimal sample complexities.** One may ask whether the $d^{k-1}$ sample complexity for learning information-exponent $k$ functions is optimal. The answer here is actually no -- the information exponent is a property of the learning algorithm (online SGD), while the computational complexity of learning via *any* algorithm can be quite different. Indeed, modifications to the learning procedure can lead to different characterizations of the difficulty of learning. For example, Damian et al. <span class="cite">[<a href="#ref-damian2023smoothing">30</a>]</span> show that explicitly *smoothing* the loss landscape (roughly speaking, averaging the loss in the neighborhood of the current parameter) amplifies the gradient signal around random initialization, and leads to learning information-exponent $k$ functions with a sample complexity of <span class="nowrap">$\Theta(d^{k/2})$.</span>

Another recent line of work <span class="cite">[<a href="#ref-dandi2024benefits">31</a>,<a href="#ref-arnaboldi2024repetita">32</a>,<a href="#ref-lee2024neural">33</a>]</span> has shown that reusing samples can also significantly improve the sample complexity of recovering the hidden subspace. The analyses we've considered so far either 1) treat full-batch GD as an approximation to population GD or 2) focus on one-pass SGD, where each gradient step is computed on a fresh batch of data. In each setting, if the target function has no low-degree term, then very many samples are needed to learn. However, if the same data points are used for multiple updates, dependence between iterates can lead to nonlinear transformations of the input, which may then reveal low-degree signal. For the case of polynomials, Lee et al. <span class="cite">[<a href="#ref-lee2024neural">33</a>]</span> show that a specific sample-reuse procedure can lead to learning arbitrary single-index polynomials with $\tilde \Theta(d)$ samples -- independent of the information exponent! This suggests a potentially important mechanism for practical gradient descent; however, it remains open to understand whether neural networks under standard training can exploit this mechanism optimally.

Finally, I will remark that there is a rich recent literature on algorithms and lower bounds for learning multi-index models, beyond SGD; the interested reader should consult the survey <span class="cite">[<a href="#ref-bruna2025survey">34</a>]</span> and the references therein.

## 5. Open directions {#sec-open-directions}
Let's take a step back and summarize what we've covered so far. Our motivating question was to understand how neural networks learn features when trained via gradient descent. For the setting of learning Gaussian multi-index models -- a stylized model of feature learning where the feature corresponds to the low-dimensional subspace -- we showed how two-layer neural networks can learn features with far fewer samples than kernel methods. While a number of interesting mathematical questions remain open,{fn: Namely: deriving end-to-end learning guarantees for generic multi-index models, and understanding the robustness of the batch-reuse phenomenon.} the papers we've discussed paint a clear conceptual picture of how feature learning occurs in this simple sandbox.

So where do we go next? The multi-index model was designed to be a stepping stone towards understanding more sophisticated forms of feature learning performed by neural networks in practice. To me, the most interesting future directions involve coming up with new settings and abstractions to analyze these more general feature learning phenomena. Given the incredible abilities of today's AI models in proving well-defined mathematical statements, there is an exciting opportunity for us as researchers to come up with new stylized models to prove theorems about, where theory building can improve our conceptual understanding and reveal fundamental truths about how neural networks learn in practice.

Below are a few directions I find particularly exciting:

**Beyond Gaussian data.** One of the biggest limitations of the prior works is that they assume the input distribution is the isotropic Gaussian (or uniform over the Boolean hypercube). The proofs we've covered rely heavily on this rotational invariance assumption, either to argue that the initial gradient step recovers the hidden subspace, or to reduce the SGD dynamics to only needing to analyze the overlap of each neuron with the hidden feature. Real-world data distributions such as images, however, are far from Gaussian. Some works have aimed to generalize existing single-index model analyses to distributions which are close to Gaussian <span class="cite">[<a href="#ref-zweig2023single">35</a>]</span>, or non-isotropic Gaussian <span class="cite">[<a href="#ref-mousavi2023gradient">36</a>]</span>. Yet real-world data distributions may themselves possess low-dimensional structure, such as lying on a low-dimensional manifold <span class="cite">[<a href="#ref-belkinmanifold">37</a>]</span>. One interesting question is thus to understand what features neural networks can learn, and at what statistical and computational complexity, when both the input distribution and the target function depend on a low-dimensional feature.

<div class="callout">

**Open Question #1:** How do neural networks learn features when both the input distribution and the target function are "low-dimensional"?

</div>

**Hierarchical feature learning and the role of depth.** The multi-index model captures a basic example of feature learning, as once the learner recovers the feature <span class="nowrap">$\mathbf{x} \mapsto \mathbf{U}\mathbf{x}$,</span> it is easy for it to learn the remainder of the target function. In practice, however, it is believed that neural networks use depth to learn a hierarchy of features. For example, in image classification, the first layer may detect edges, while the next may use these edge features to detect shapes. Each layer of the neural network is thus learning a progressively more complex feature.

<div class="callout">

**Open Question #2:** How do neural networks use depth to learn a hierarchy of features?

</div>

There has been some recent progress towards understanding this question. A multi-index model can be thought of as a target function of the form <span class="nowrap">$f^*(\mathbf{x}) = g(h(\mathbf{x}))$,</span> where the hidden feature is the linear function <span class="nowrap">$h(\mathbf{x}) = \mathbf{U}\mathbf{x}$.</span> By considering more general features $h$ -- say polynomial functions -- one obtains a larger family of *hierarchical* functions. A recent line of work <span class="cite">[<a href="#ref-nichani2023provable">38</a>,<a href="#ref-wang2024learning">39</a>,<a href="#ref-fu2025learning">40</a>]</span> has shown that *three-layer* neural networks are capable of efficiently learning such hierarchical functions for a certain class of polynomial features <span class="nowrap">$h$.</span> The learning dynamics proceed similarly to [Section 3.2](#sec-one-step) -- the first layer encodes a random feature map, and a single large gradient step on the second layer is able to recover the feature <span class="nowrap">$h(\mathbf{x})$.</span> It can be further shown that these functions are not learnable via two-layer neural networks, thus establishing a separation between the power of two- and three-layer networks from the perspective of learnability via SGD. More generally, <span class="cite">[<a href="#ref-dandi2026computational">41</a>,<a href="#ref-bruna2026multiscale">42</a>]</span> introduce hierarchical variants of the multi-index model, where each layer in the hierarchy implements a multi-index model of the output of the previous layer. These works demonstrate cases where GD on a deep network can learn this sequence of features and thus the target function with significantly fewer samples than a shallower network.

While the models we've discussed so far operate on continuous inputs, natural language is made up of discrete sequences of tokens, yet nonetheless possesses hierarchical structure we may want a neural network to learn. One interesting question is thus to develop simplified theoretical models which capture the hierarchical structure of language, and understand the extent to which neural networks trained via SGD can learn these models. One example is the Random Hierarchy Model (RHM) <span class="cite">[<a href="#ref-cagnetta2024deep">43</a>]</span>, a generative model for language where the label of each input sequence depends on a hierarchy of progressively higher level features. Ren et al. <span class="cite">[<a href="#ref-ren2026provable">44</a>]</span> show that deep convolutional networks trained via GD can efficiently learn an RHM by learning the hierarchy of relevant features. Developing more general models for language, as well as for domains such as formal math or scientific data, and understanding the dynamics of neural networks when trained on such tasks is another exciting future direction.

<div class="callout">

**Open Question #3:** What are theoretical models which capture the hierarchical structure of real-world data, and how are they learned by neural networks?

</div>

See also: [Open Direction 2: What would a theory capable of capturing natural data look like?](https://learningmechanics.pub/openquestions/theory-for-natural-data/)

**Connections to feature learning in practice.** Stylized analyses of feature learning can still provide insight towards how neural networks are trained in practice, and potentially suggest alternate learning procedures. One relevant mechanism is the *Neural Feature Ansatz* <span class="cite">[<a href="#ref-radhakrishnan2024mechanism">45</a>]</span>, which posits that the features encoded by the $l$th layer of a neural network are the "average gradient outer product" of the model output with respect to the input to that layer. For the first layer $\mathbf{W}_1$ of a neural network <span class="nowrap">$f(\mathbf{x})$,</span> the Ansatz reduces to
$$
\mathbf{W}_1^\top \mathbf{W}_1 \propto \mathbb{E}_{\mathbf{x}}\left[\nabla f(\mathbf{x}) \nabla f(\mathbf{x})^\top\right]. \tag{6}
$$
When the target function is a multi-index model, equation (6) implies that the first layer weights will learn the hidden subspace <span class="nowrap">$\mathbf{U}$,</span> coinciding with the derivation in [Section 3.2.2](#sec-multi-index-one-step). Based on this ansatz, Radhakrishnan et al. <span class="cite">[<a href="#ref-radhakrishnan2024mechanism">45</a>]</span> introduce the *Recursive Feature Machine* algorithm, an adaptive kernel method which alternates between estimating a subspace of relevant features and fitting a kernel method to these relevant features. This procedure is reminiscent of the learning dynamics of a two-layer neural network, where the training of the second layer is a kernel regression problem with a *learned* kernel depending only on the subspace <span class="nowrap">$\mathbf{U}$.</span>

Another proposed mechanism, called *Neural LoFi* <span class="cite">[<a href="#ref-dandi2026deep">46</a>]</span>, takes direct motivation from the multi-index derivation. In two-layer networks, we saw that the learned features were given by the matrix <span class="nowrap">$\mathbf{M} = \E[f^*(\mathbf{x})\mathbf{x}\mathbf{x}^\top]$.</span> Dandi et al. <span class="cite">[<a href="#ref-dandi2026deep">46</a>]</span> define an idealized learning procedure where the "features" learned by the $l$th layer are the top eigenvectors of the matrix <span class="nowrap">$\E[f^*(\mathbf{x})\mathbf{z}_{l-1}\mathbf{z}_{l-1}^\top]$,</span> where $\mathbf{z}_{l-1}$ are the outputs of the previous layer. This procedure agrees with the performance of neural networks trained with gradient descent in the early stages of training, learns salient feature maps when trained on image data, and casts hierarchical feature learning in deep networks as compositions of simple, *low-degree* features.

<div class="callout">

**Open Question #4:** What can our existing stylized analyses of feature learning tell us about how neural networks learn features in practice?

</div>

**Analyses of vanilla gradient descent.** The critical reader may point out that none of the algorithms we've discussed correspond to gradient descent literally as it is implemented in practice; indeed, each of these algorithms relies on various "tricks" such as layerwise training or well-chosen initializations and learning rates. Empirically, however, the ability of neural networks to learn multi-index models is much more robust, and occurs beyond just the theoretical settings for which we have provable guarantees. While analyzing stylized variants of SGD provides a starting point towards understanding which behaviors can be learned by neural networks, our ultimate goal is to characterize the learning dynamics under "standard training" conditions such as common initialization schemes and joint training of both layers. Some initial progress has been made towards this goal: Glasgow <span class="cite">[<a href="#ref-glasgow2024sgd">47</a>]</span> shows that for the task of learning the XOR (or 2-sparse parity) function <span class="nowrap">$f^*(\mathbf{x}) = x_1x_2$,</span> standard training of a two-layer neural network can learn $f^*$ in $\tilde \Theta(d)$ samples. Deriving similar learning guarantees for more general families of multi-index models remains an interesting open question, and may require fundamentally new techniques.

<div class="callout">

**Open Question #5:** Can we analyze the dynamics of gradient descent under "standard" training assumptions?

</div>

## Acknowledgements
Thank you to Alex Damian, Eric Michaud, Jamie Simon, Yunwei Ren, and Zach Izzo for helpful feedback on this post!

## References

<ol class="references-list">
<li id="ref-olah2017feature">Chris Olah, Alexander Mordvintsev, and Ludwig Schubert. [*Feature visualization.*](https://distill.pub/2017/feature-visualization) Distill, 2017.</li>
<li id="ref-jacot2018neural">Arthur Jacot, Franck Gabriel, and Clément Hongler. [*Neural tangent kernel: Convergence and generalization in neural networks.*](https://arxiv.org/abs/1806.07572) Conference on Neural Information Processing Systems (NeurIPS), 2018.</li>
<li id="ref-soltanolkotabi2018theoretical">Mahdi Soltanolkotabi, Adel Javanmard, and Jason D. Lee. [*Theoretical insights into the optimization landscape of over-parameterized shallow neural networks.*](https://arxiv.org/abs/1707.04926) IEEE Transactions on Information Theory, 2018.</li>
<li id="ref-du2018gradient">Simon S. Du, Xiyu Zhai, Barnabás Póczos, and Aarti Singh. [*Gradient descent provably optimizes over-parameterized neural networks.*](https://arxiv.org/abs/1810.02054) International Conference on Learning Representations (ICLR), 2019.</li>
<li id="ref-du2019gradient">Simon Du, Jason Lee, Haochuan Li, Liwei Wang, and Xiyu Zhai. [*Gradient descent finds global minima of deep neural networks.*](https://arxiv.org/abs/1811.03804) International Conference on Machine Learning (ICML), 2019.</li>
<li id="ref-arora2019exact">Sanjeev Arora, Simon S. Du, Wei Hu, Zhiyuan Li, Russ R. Salakhutdinov, and Ruosong Wang. [*On exact computation with an infinitely wide neural net.*](https://arxiv.org/abs/1904.11955) Conference on Neural Information Processing Systems (NeurIPS), 2019.</li>
<li id="ref-lee2020finite">Jaehoon Lee, Samuel Schoenholz, Jeffrey Pennington, Ben Adlam, Lechao Xiao, Roman Novak, and Jascha Sohl-Dickstein. [*Finite versus infinite neural networks: an empirical study.*](https://arxiv.org/abs/2007.15801) Conference on Neural Information Processing Systems (NeurIPS), 2020.</li>
<li id="ref-chizat2019lazy">Lénaïc Chizat, Edouard Oyallon, and Francis Bach. [*On lazy training in differentiable programming.*](https://arxiv.org/abs/1812.07956) Conference on Neural Information Processing Systems (NeurIPS), 2019.</li>
<li id="ref-yang2021tensor">Greg Yang and Edward J. Hu. [*Tensor Programs IV: Feature learning in infinite-width neural networks.*](https://arxiv.org/abs/2011.14522) International Conference on Machine Learning (ICML), 2021.</li>
<li id="ref-yang2023spectral">Greg Yang, James B. Simon, and Jeremy Bernstein. [*A spectral condition for feature learning.*](https://arxiv.org/abs/2310.17813) 2023.</li>
<li id="ref-mei2018meanfield">Song Mei, Andrea Montanari, and Phan-Minh Nguyen. [*A mean field view of the landscape of two-layers neural networks.*](https://arxiv.org/abs/1804.06561) Proceedings of the National Academy of Sciences, 2018.</li>
<li id="ref-chizat2018optimaltransport">Lénaïc Chizat and Francis Bach. [*On the global convergence of gradient descent for over-parameterized models using optimal transport.*](https://arxiv.org/abs/1805.09545) Conference on Neural Information Processing Systems (NeurIPS), 2018.</li>
<li id="ref-ghorbani2019limitations">Behrooz Ghorbani, Song Mei, Theodor Misiakiewicz, and Andrea Montanari. [*Limitations of lazy training of two-layers neural networks.*](https://arxiv.org/abs/1906.08899) Conference on Neural Information Processing Systems (NeurIPS), 2019.</li>
<li id="ref-ghorbani2021linearized">Behrooz Ghorbani, Song Mei, Theodor Misiakiewicz, and Andrea Montanari. [*Linearized two-layers neural networks in high dimension.*](https://arxiv.org/abs/1904.12191) Annals of Statistics, 2021.</li>
<li id="ref-hsu2025dimension">Daniel Hsu. [*Dimension lower bounds for linear approaches to function approximation.*](https://arxiv.org/abs/2508.13346) 2025.</li>
<li id="ref-damian2022neural">Alexandru Damian, Jason Lee, and Mahdi Soltanolkotabi. [*Neural networks can learn representations with gradient descent.*](https://arxiv.org/abs/2206.15144) Conference on Learning Theory (COLT), 2022.</li>
<li id="ref-arous2021online">Gérard Ben Arous, Reza Gheissari, and Aukosh Jagannath. [*Online stochastic gradient descent on non-convex losses from high-dimensional inference.*](https://arxiv.org/abs/2003.10409) Journal of Machine Learning Research (JMLR), 2021.</li>
<li id="ref-bietti2022learning">Alberto Bietti, Joan Bruna, Clayton Sanford, and Min Jae Song. [*Learning single-index models with shallow neural networks.*](https://arxiv.org/abs/2210.15651) Conference on Neural Information Processing Systems (NeurIPS), 2022.</li>
<li id="ref-abbe2023sgd">Emmanuel Abbe, Enric Boix-Adserà, and Theodor Misiakiewicz. [*SGD learning on neural networks: leap complexity and saddle-to-saddle dynamics.*](https://arxiv.org/abs/2302.11055) Conference on Learning Theory (COLT), 2023.</li>
<li id="ref-dandi2024two">Yatin Dandi, Florent Krzakala, Bruno Loureiro, Luca Pesce, and Ludovic Stephan. [*How two-layer neural networks learn, one (giant) step at a time.*](https://arxiv.org/abs/2305.18270) Journal of Machine Learning Research (JMLR), 2024.</li>
<li id="ref-jacot2021saddle">Arthur Jacot, François Ged, Berfin Şimşek, Clément Hongler, and Franck Gabriel. [*Saddle-to-saddle dynamics in deep linear networks: Small initialization training, symmetry, and sparsity.*](https://arxiv.org/abs/2106.15933) 2021.</li>
<li id="ref-pesme2023saddle">Scott Pesme and Nicolas Flammarion. [*Saddle-to-saddle dynamics in diagonal linear networks.*](https://arxiv.org/abs/2304.00488) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-bietti2025learning">Alberto Bietti, Joan Bruna, and Loucas Pillaud-Vivien. [*On learning Gaussian multi-index models with gradient flow part I: General properties and two-timescale learning.*](https://arxiv.org/abs/2310.19793) Communications on Pure and Applied Mathematics, 2025.</li>
<li id="ref-kaplan2020scaling">Jared Kaplan, Sam McCandlish, Tom Henighan, Tom B. Brown, Benjamin Chess, Rewon Child, Scott Gray, Alec Radford, Jeffrey Wu, and Dario Amodei. [*Scaling laws for neural language models.*](https://arxiv.org/abs/2001.08361) 2020.</li>
<li id="ref-wei2022emergent">Jason Wei, Yi Tay, Rishi Bommasani, Colin Raffel, Barret Zoph, Sebastian Borgeaud, Dani Yogatama, Maarten Bosma, Denny Zhou, Donald Metzler, Ed H. Chi, Tatsunori Hashimoto, Oriol Vinyals, Percy Liang, Jeff Dean, and William Fedus. [*Emergent abilities of large language models.*](https://arxiv.org/abs/2206.07682) Transactions on Machine Learning Research (TMLR), 2022.</li>
<li id="ref-michaud2023quantization">Eric Michaud, Ziming Liu, Uzay Girit, and Max Tegmark. [*The quantization model of neural scaling.*](https://arxiv.org/abs/2303.13506) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-ren2025emergence">Yunwei Ren, Eshaan Nichani, Denny Wu, and Jason Lee. [*Emergence and scaling laws in SGD learning of shallow neural networks.*](https://arxiv.org/abs/2504.19983) Conference on Neural Information Processing Systems (NeurIPS), 2025.</li>
<li id="ref-barak2022hidden">Boaz Barak, Benjamin Edelman, Surbhi Goel, Sham Kakade, Eran Malach, and Cyril Zhang. [*Hidden progress in deep learning: SGD learns parities near the computational limit.*](https://arxiv.org/abs/2207.08799) Conference on Neural Information Processing Systems (NeurIPS), 2022.</li>
<li id="ref-pmlr-v178-abbe22a">Emmanuel Abbe, Enric Boix-Adserà, and Theodor Misiakiewicz. [*The merged-staircase property: a necessary and nearly sufficient condition for SGD learning of sparse functions on two-layer neural networks.*](https://arxiv.org/abs/2202.08658) Conference on Learning Theory (COLT), 2022.</li>
<li id="ref-damian2023smoothing">Alex Damian, Eshaan Nichani, Rong Ge, and Jason D. Lee. [*Smoothing the landscape boosts the signal for SGD: Optimal sample complexity for learning single index models.*](https://arxiv.org/abs/2305.10633) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-dandi2024benefits">Yatin Dandi, Emanuele Troiani, Luca Arnaboldi, Luca Pesce, Lenka Zdeborová, and Florent Krzakala. [*The benefits of reusing batches for gradient descent in two-layer networks: Breaking the curse of information and leap exponents.*](https://arxiv.org/abs/2402.03220) International Conference on Machine Learning (ICML), 2024.</li>
<li id="ref-arnaboldi2024repetita">Luca Arnaboldi, Yatin Dandi, Florent Krzakala, Luca Pesce, and Ludovic Stephan. [*Repetita iuvant: Data repetition allows SGD to learn high-dimensional multi-index functions.*](https://arxiv.org/abs/2405.15459) 2024.</li>
<li id="ref-lee2024neural">Jason D. Lee, Kazusato Oko, Taiji Suzuki, and Denny Wu. [*Neural network learns low-dimensional polynomials with SGD near the information-theoretic limit.*](https://arxiv.org/abs/2406.01581) Conference on Neural Information Processing Systems (NeurIPS), 2024.</li>
<li id="ref-bruna2025survey">Joan Bruna and Daniel Hsu. [*Survey on algorithms for multi-index models.*](https://arxiv.org/abs/2504.05426) Statistical Science, 2025.</li>
<li id="ref-zweig2023single">Aaron Zweig, Loucas Pillaud-Vivien, and Joan Bruna. [*On single-index models beyond Gaussian data.*](https://arxiv.org/abs/2307.15804) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-mousavi2023gradient">Alireza Mousavi-Hosseini, Denny Wu, Taiji Suzuki, and Murat A. Erdogdu. [*Gradient-based feature learning under structured data.*](https://arxiv.org/abs/2309.03843) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-belkinmanifold">Mikhail Belkin and Partha Niyogi. [*Laplacian eigenmaps for dimensionality reduction and data representation.*](https://www2.imm.dtu.dk/projects/manifold/Papers/Laplacian.pdf) Neural Computation, 2003.</li>
<li id="ref-nichani2023provable">Eshaan Nichani, Alex Damian, and Jason D. Lee. [*Provable guarantees for nonlinear feature learning in three-layer neural networks.*](https://arxiv.org/abs/2305.06986) Conference on Neural Information Processing Systems (NeurIPS), 2023.</li>
<li id="ref-wang2024learning">Zihao Wang, Eshaan Nichani, and Jason Lee. [*Learning hierarchical polynomials with three-layer neural networks.*](https://arxiv.org/abs/2311.13774) International Conference on Learning Representations (ICLR), 2024.</li>
<li id="ref-fu2025learning">Hengyu Fu, Zihao Wang, Eshaan Nichani, and Jason Lee. [*Learning hierarchical polynomials of multiple nonlinear features.*](https://arxiv.org/abs/2411.17201) International Conference on Learning Representations (ICLR), 2025.</li>
<li id="ref-dandi2026computational">Yatin Dandi, Luca Pesce, Lenka Zdeborová, and Florent Krzakala. [*The computational advantage of depth in learning high-dimensional hierarchical targets.*](https://arxiv.org/abs/2502.13961) Conference on Neural Information Processing Systems (NeurIPS), 2025.</li>
<li id="ref-bruna2026multiscale">Joan Bruna. [*The multiscale single-index model: A stylized model for hierarchical feature learning.*](https://arxiv.org/abs/2607.03347) 2026.</li>
<li id="ref-cagnetta2024deep">Francesco Cagnetta, Leonardo Petrini, Umberto M. Tomasini, Alessandro Favero, and Matthieu Wyart. [*How deep neural networks learn compositional data: The random hierarchy model.*](https://arxiv.org/abs/2307.02129) Physical Review X, 2024.</li>
<li id="ref-ren2026provable">Yunwei Ren, Yatin Dandi, Florent Krzakala, and Jason D. Lee. [*Provable learning of random hierarchy models and hierarchical shallow-to-deep chaining.*](https://arxiv.org/abs/2601.19756) Conference on Learning Theory (COLT), 2026.</li>
<li id="ref-radhakrishnan2024mechanism">Adityanarayanan Radhakrishnan, Daniel Beaglehole, Parthe Pandit, and Mikhail Belkin. [*Mechanism for feature learning in neural networks and backpropagation-free machine learning models.*](https://arxiv.org/abs/2212.13881) Science, 2024.</li>
<li id="ref-dandi2026deep">Yatin Dandi, Matteo Vilucchio, Luca Arnaboldi, Hugo Tabanelli, and Florent Krzakala. [*Deep learning as neural low-degree filtering: A spectral theory of hierarchical feature learning.*](https://arxiv.org/abs/2605.13612) Conference on Neural Information Processing Systems (NeurIPS), 2026.</li>
<li id="ref-glasgow2024sgd">Margalit Glasgow. [*SGD finds then tunes features in two-layer neural networks with near-optimal sample complexity: A case study in the XOR problem.*](https://arxiv.org/abs/2309.15111) International Conference on Learning Representations (ICLR), 2024.</li>
</ol>

---

## Citation

{{CITATION}}

import Text "mo:core/Text";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Blob "mo:core/Blob";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  //////////////////////////////////////////////////////
  // Admin Authentication
  //////////////////////////////////////////////////////

  // Only a single admin account (admin can be created if no password exists yet)
  var adminEmail : ?Text = null;
  var adminPasswordHash : ?Blob = null;
  var adminPrincipal : ?Principal = null;

  func setAdminCredentials(email : Text, passwordHash : Blob, principal : Principal) {
    adminEmail := ?email;
    adminPasswordHash := ?passwordHash;
    adminPrincipal := ?principal;
  };

  // Admin Account Management
  public shared ({ caller }) func createAdmin(email : Text, passwordHash : Blob) : async () {
    if (adminPasswordHash != null) {
      Runtime.trap("Admin account already exists. Use admin login instead.");
    };
    // Store credentials and assign admin role
    setAdminCredentials(email, passwordHash, caller);
  };

  public shared ({ caller }) func adminLogin(email : Text, passwordHash : Blob) : async () {
    switch (adminEmail, adminPasswordHash, adminPrincipal) {
      case (?storedEmail, ?storedPasswordHash, ?storedPrincipal) {
        if (storedEmail == email and storedPasswordHash == passwordHash) {
          // Password matches - assign admin role to caller if not already assigned
          if (caller != storedPrincipal) {
            // Update the admin principal to the current caller
            adminPrincipal := ?caller;
          };
        } else {
          Runtime.trap("Authentication failed. Incorrect admin credentials.");
        };
      };
      case (_) { Runtime.trap("Admin credentials not initialized") };
    };
  };

  // User Profile type
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Offer type
  public type OfferStatus = {
    #pending;
    #approved;
    #disabled;
  };

  public type Offer = {
    id : Text;
    title : Text;
    description : Text;
    image : ?Text;
    affiliateUrl : Text;
    category : Text;
    tags : [Text];
    status : OfferStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  // Post type
  public type PostStatus = {
    #draft;
    #published;
    #archived;
  };

  public type Post = {
    id : Text;
    title : Text;
    slug : Text;
    body : Text;
    status : PostStatus;
    createdAt : Time.Time;
    updatedAt : Time.Time;
  };

  // Click event type
  public type ClickEvent = {
    offerId : Text;
    timestamp : Time.Time;
    referrer : ?Text;
  };

  let offers = Map.empty<Text, Offer>();
  let posts = Map.empty<Text, Post>();
  let clickEvents = Map.empty<Text, [ClickEvent]>();

  // For generating sequential offer IDs
  var offerIdCounter = 0 : Nat;

  //////////////////////////////////////////////////////
  // User Profile Functions
  //////////////////////////////////////////////////////

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  //////////////////////////////////////////////////////
  // Offer Functions (List Offers)
  //////////////////////////////////////////////////////

  // Get offer (public, but only approved offers for non-admins)
  public query ({ caller }) func getOffer(id : Text) : async Offer {
    switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?offer) {
        // Admins can see all offers, non-admins only see approved offers
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        if (not isAdmin and offer.status != #approved) {
          Runtime.trap("Offer not found");
        };
        offer;
      };
    };
  };

  // Get all offers
  public query ({ caller }) func getAllOffers() : async [Offer] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    if (isAdmin) {
      // Admins see all offers
      offers.values().toArray();
    } else {
      // Non-admins only see approved offers
      offers.values().filter(
        func(offer) {
          offer.status == #approved;
        }
      ).toArray();
    };
  };

  // Get offers by category
  public query ({ caller }) func getOffersByCategory(category : Text) : async [Offer] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    offers.values().filter(
      func(offer) {
        if (isAdmin) {
          // Admins see all offers in the category
          offer.category == category;
        } else {
          // Non-admins only see approved offers in the category
          offer.category == category and offer.status == #approved;
        };
      }
    ).toArray();
  };

  // Get offers by tags
  public query ({ caller }) func getOffersByTag(tag : Text) : async [Offer] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    offers.values().filter(
      func(offer) {
        if (isAdmin) {
          offer.tags.find(func(t) { t == tag }) != null;
        } else {
          offer.status == #approved and offer.tags.find(func(t) { t == tag }) != null;
        };
      }
    ).toArray();
  };

  // Get offers by status
  public query ({ caller }) func getOffersByStatus(status : OfferStatus) : async [Offer] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can get offers by status");
    };
    offers.values().filter(func(offer) { offer.status == status }).toArray();
  };

  //////////////////////////////////////////////////////
  // Posts Functions
  //////////////////////////////////////////////////////

  // Get post (public, but only published posts for non-admins)
  public query ({ caller }) func getPost(id : Text) : async Post {
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        // Admins can see all posts, non-admins only see published posts
        let isAdmin = AccessControl.isAdmin(accessControlState, caller);
        if (not isAdmin and post.status != #published) {
          Runtime.trap("Post not found");
        };
        post;
      };
    };
  };

  // Get all posts (public, but only published posts for non-admins)
  public query ({ caller }) func getAllPosts() : async [Post] {
    let isAdmin = AccessControl.isAdmin(accessControlState, caller);
    if (isAdmin) {
      // Admins see all posts
      posts.values().toArray();
    } else {
      // Non-admins only see published posts
      posts.values().filter(
        func(post) {
          post.status == #published;
        }
      ).toArray();
    };
  };

  //////////////////////////////////////////////////////
  // Click Tracking
  //////////////////////////////////////////////////////

  // Record click event (public)
  public shared func recordClick(offerId : Text, referrer : ?Text) : async () {
    let event : ClickEvent = {
      offerId;
      timestamp = Time.now();
      referrer;
    };
    let currentEvents = switch (clickEvents.get(offerId)) {
      case (null) { [] };
      case (?events) { events };
    };
    clickEvents.add(offerId, currentEvents.concat([event]));
  };

  // Track click for affiliate and return redirect URL (public)
  public shared ({ caller }) func getOfferUrl(offerId : Text, referrer : ?Text) : async Text {
    let offer = await getOfferInternal(offerId);
    await recordClick(offerId, referrer);
    offer.affiliateUrl;
  };

  // Helper function for retrieving offers with authorization checks
  func getOfferInternal(offerId : Text) : async Offer {
    switch (offers.get(offerId)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?offer) {
        switch (offer.status) {
          case (#approved) { offer };
          case (_) { Runtime.trap("Offer not available") };
        };
      };
    };
  };

  // Get click counts for an offer (admin only)
  public query ({ caller }) func getClickCount(offerId : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view analytics");
    };
    switch (clickEvents.get(offerId)) {
      case (null) { 0 };
      case (?events) { events.size() };
    };
  };

  // Get click events for an offer (admin only - analytics)
  public query ({ caller }) func getClickEvents(offerId : Text) : async [ClickEvent] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view analytics");
    };
    switch (clickEvents.get(offerId)) {
      case (null) { [] };
      case (?events) { events };
    };
  };

  //////////////////////////////////////////////////////
  // Admin Backend Interface for Offers
  //////////////////////////////////////////////////////

  func generateNewOfferId() : Nat {
    let newId = offerIdCounter + 1;
    offerIdCounter := newId;
    newId;
  };

  // Add new offer (admin only)
  public shared ({ caller }) func addOffer(
    title : Text,
    description : Text,
    image : ?Text,
    affiliateUrl : Text,
    category : Text,
    tags : [Text],
    status : OfferStatus,
  ) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add offers");
    };

    let newId = generateNewOfferId();
    let idText = newId.toText();

    let newOffer : Offer = {
      id = idText;
      title;
      description;
      image;
      affiliateUrl;
      category;
      tags;
      status;
      createdAt = Time.now();
      updatedAt = Time.now();
    };

    offers.add(idText, newOffer);
    idText;
  };

  // Update existing offer (admin only)
  public shared ({ caller }) func updateOffer(
    id : Text,
    title : Text,
    description : Text,
    image : ?Text,
    affiliateUrl : Text,
    category : Text,
    tags : [Text],
    status : OfferStatus,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update offers");
    };

    switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?existingOffer) {
        let updatedOffer : Offer = {
          id;
          title;
          description;
          image;
          affiliateUrl;
          category;
          tags;
          status;
          createdAt = existingOffer.createdAt;
          updatedAt = Time.now();
        };
        offers.add(id, updatedOffer);
      };
    };
  };

  // Delete offer (admin only)
  public shared ({ caller }) func deleteOffer(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete offers");
    };
    if (not offers.containsKey(id)) {
      Runtime.trap("Offer not found");
    };
    offers.remove(id);
  };

  // Update offer status (admin only)
  public shared ({ caller }) func updateOfferStatus(id : Text, newStatus : OfferStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update offer status");
    };
    switch (offers.get(id)) {
      case (null) { Runtime.trap("Offer not found") };
      case (?offer) {
        let updatedOffer : Offer = { offer with status = newStatus; updatedAt = Time.now() };
        offers.add(id, updatedOffer);
      };
    };
  };

  //////////////////////////////////////////////////////
  // Admin Backend Interface for Posts
  //////////////////////////////////////////////////////

  // Create post (admin only)
  public shared ({ caller }) func createPost(
    id : Text,
    title : Text,
    slug : Text,
    body : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create posts");
    };
    if (posts.containsKey(id)) { Runtime.trap("Post with this ID already exists") };
    let now = Time.now();
    let post : Post = {
      id;
      title;
      slug;
      body;
      status = #draft;
      createdAt = now;
      updatedAt = now;
    };
    posts.add(id, post);
  };

  // Update post (admin only)
  public shared ({ caller }) func updatePost(
    id : Text,
    title : Text,
    slug : Text,
    body : Text,
    status : PostStatus,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update posts");
    };
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post not found") };
      case (?existingPost) {
        let updatedPost : Post = {
          id;
          title;
          slug;
          body;
          status;
          createdAt = existingPost.createdAt;
          updatedAt = Time.now();
        };
        posts.add(id, updatedPost);
      };
    };
  };

  // Delete post (admin only)
  public shared ({ caller }) func deletePost(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete posts");
    };
    if (not posts.containsKey(id)) {
      Runtime.trap("Post not found");
    };
    posts.remove(id);
  };

  // Update post status (admin only)
  public shared ({ caller }) func updatePostStatus(id : Text, newStatus : PostStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update post status");
    };
    switch (posts.get(id)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        let updatedPost : Post = { post with status = newStatus; updatedAt = Time.now() };
        posts.add(id, updatedPost);
      };
    };
  };

  //////////////////////////////////////////////////////
  // Data Seeding (admin only)
  //////////////////////////////////////////////////////

  public shared ({ caller }) func seedData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can seed data");
    };

    // Seed categories, offers, and posts
    offers.add(
      "offer1",
      {
        id = "offer1";
        title = "Acme Bank Savings Account";
        description = "High-yield savings account with 2.5% interest rate";
        image = null;
        affiliateUrl = "https://acmebank.com/signup?affid=123";
        category = "Banking";
        tags = ["savings", "bank"];
        status = #approved;
        createdAt = Time.now();
        updatedAt = Time.now();
      },
    );

    posts.add(
      "post1",
      {
        id = "post1";
        title = "Getting Started with Banking";
        slug = "getting-started-banking";
        body = "This guide will help you find the right bank account for you ...";
        status = #published;
        createdAt = Time.now();
        updatedAt = Time.now();
      },
    );
  };
};

/* Each exercise links back to a chapter in the existing Interview Field Manual. */
(() => {
  "use strict";
  const units = [];
  function add(category, group, stage, sheet, type, prerequisites, rows) {
    rows
      .trim()
      .split("\n")
      .map((line) => line.split("|"))
      .forEach(([id, title, prompt, check, source]) => {
        units.push({
          id,
          title,
          prompt,
          check,
          sheet: source || sheet,
          group,
          stage,
          type,
          category,
          prerequisites,
        });
      });
  }
  add(
    "core",
    "Computer networks",
    1,
    "computer-networks",
    "recall",
    [],
    `
net-path|OSI and TCP/IP|Trace a browser request down the TCP/IP stack and back. Where do a router and an Ethernet switch act?|Name the application, transport, internet and link layers. Separate IP next-hop routing from local frame delivery.
net-transport|TCP, UDP and the handshake|Draw the messages needed before the first TCP payload. When would UDP be a better fit?|Track SYN, SYN-ACK and ACK, including sequence numbers in both directions. Explain how the application handles loss with UDP.
net-control|Flow and congestion control|A fast sender slows down although the receiver has buffer space. What else limits it?|Distinguish the advertised receive window from the congestion window. Consider congestion signals and round-trip delay.
net-address|IP addressing, subnetting and routing|For 192.0.2.70/26, identify its network, broadcast and next-hop decision for 192.0.2.140.|The network spans .64 through .127. Explain why .140 is remote and how a routing table selects the next hop.
net-dns|DNS resolution|Trace a lookup that misses the local cache. How can two users receive different answers?|Include recursive resolver, delegation, authoritative answer and TTL. Discuss caching and geographic routing.
net-https|HTTP, HTTPS and TLS|Describe the first HTTPS request to a new host. How is the host authenticated?|Connect DNS, transport, certificate validation, key establishment and the encrypted HTTP exchange. State your HTTP version.`,
  );
  add(
    "core",
    "Operating systems",
    1,
    "operating-systems",
    "recall",
    [],
    `
os-threads|Processes, threads and context switches|What changes when a scheduler switches between threads in one process versus different processes?|Distinguish saved registers and stack from process address space. Mention shared memory and isolation.
os-scheduling|CPU scheduling|Trace round robin for three jobs arriving together with burst lengths 2, 4 and 8 and quantum 2.|Draw a timeline. Compute completion and waiting times; explain quantum overhead and fairness.
os-locks|Synchronization, mutexes and semaphores|Design a pool of three reusable connections shared by eight threads.|Explain how a counting semaphore bounds borrowers and how a mutex guards the collection. Include release on failure.
os-deadlock|Deadlock|Two account transfers acquire locks in opposite orders. Give a safe rule for acquisition.|Describe the wait cycle and how a total order breaks circular wait. Handle a transfer to the same account.
os-memory|Memory, paging and virtual memory|Trace a load that misses the TLB and then faults on a nonresident page.|Separate translation from residency. Describe page tables, fault handling, replacement and possible write-back.
os-ipc|Interprocess communication|Choose a pipe, shared memory or a socket for a worker process returning image thumbnails.|Describe message boundaries, copying, lifetime, synchronization and what happens if one process exits.`,
  );
  add(
    "core",
    "Databases",
    1,
    "dbms-sql",
    "recall",
    [],
    `
db-join|SQL joins|Write a query returning every customer and their paid order count, including customers with zero orders.|Use a left join, carefully place the paid predicate, and count a non-null order ID. Test a customer with only unpaid orders.
db-normal|Keys and normalization|Model enrollments with course titles and instructor offices. Which updates can become inconsistent?|State functional dependencies and candidate keys. Decompose according to the dependencies you assumed.
db-acid|ACID and transactions|A transfer debits A and then the process crashes before crediting B. What protects the accounts?|Name the transaction boundary and distinguish atomicity from durability. State when commit is acknowledged.
db-index|Indexing and B+ trees|Pick an index for a recent-orders query filtered by customer and sorted by creation time.|Discuss composite key order, range scans, a deterministic tie-breaker and the cost on writes.
db-isolation|Isolation and concurrency control|Two transactions each read the number of doctors on call and take one doctor off duty. What can go wrong?|Explain write skew, name the cross-row invariant and describe a serializable retry or explicit coordination.
db-plan|Query optimization|A paginated order search became slower as rows grew. Which evidence would you collect before adding an index?|Read the plan, row estimates and actual cardinality. Check scans, sort and selectivity; compare before and after.`,
  );
  add(
    "core",
    "Object-oriented programming",
    1,
    "oop-cpp",
    "recall",
    [],
    `
oop-encap|Encapsulation and abstraction|Design a wallet interface that prevents a negative debit. What belongs behind the interface?|Describe invariants, private state and explicit failure. Show which details can change without breaking callers.
oop-poly|Inheritance and polymorphism|Explain how checkout can use card and UPI implementations through one interface.|Trace dynamic dispatch; restrict the contract to guarantees both implementations can honor.
oop-overload|Overloading and overriding|Give a C++ example where a different parameter type accidentally hides a base method.|Distinguish overload resolution at compile time from virtual dispatch at runtime. Use override to check the signature.
oop-life|Constructors and ownership|Who closes a file if an exception occurs after opening it? Design the object lifetime.|Explain construction, destruction, RAII, copying and moves. Tie a single owner to a single close.
oop-design|SOLID and interfaces|A report class loads data, formats output and sends email. How would you add PDF export?|Separate reasons to change. Give the caller a small interface and show how a fake enables a test.`,
  );
  add(
    "dev",
    "React",
    1,
    "react",
    "exercise",
    [],
    `
react-state|Components, props and state|Build a filterable list of your practice problems. Decide who owns the search text and selected row.|Show one source of truth. Verify typing and clearing the filter and explain stable keys.
react-effects|Hooks and API integration|Fetch a filtered list. Rapidly change the query while the first request is still pending.|Render loading, empty, success and error states. Demonstrate cleanup or an ignore flag so stale results cannot win.
react-memo|useMemo and performance|Profile a slow filtered list. Compare render times before and after memoizing the costly calculation.|Record measured render evidence and a dependency change that invalidates the memo. Explain what memoization costs.
react-context|Context and state management|Build a theme selector shared by two routes while keeping form input local to its page.|Explain provider boundaries, which consumers rerender, and when colocated state is sufficient.
react-routing|Routing and component architecture|Create list and detail routes for a project portfolio. Open a detail URL directly and then use Back.|Test valid and unknown IDs, direct entry and browser history. Separate fetching from presentation.`,
  );
  add(
    "dev",
    "FastAPI",
    1,
    "fastapi",
    "exercise",
    [],
    `
api-routing|Routing, Pydantic and validation|Create POST /practice with a problem ID, date and positive duration. Define a response model.|Test a valid payload, a missing field and negative duration. Check status codes and explain what the client sees.
api-deps|Dependency injection and SQLAlchemy|Use a request-scoped database session for creating a practice entry. Substitute a test database.|Show commit, rollback and cleanup. Ensure one failed write leaves no partial entry.
api-auth|Authentication and JWT|Build a private notes endpoint and test valid, expired and missing credentials in your own application.|Verify signature and expiry with trusted configuration. Check access to the requested note as a separate decision.
api-async|Async programming and background tasks|Implement a small report endpoint. Decide which work can happen after the response.|Demonstrate a non-blocking I/O call. Explain process lifetime and where a durable queue becomes necessary.
api-middleware|Middleware and API architecture|Attach a request ID and duration to application logs for a small service.|Trace a successful request and one validation failure. Organize routers, services and persistence.
api-deploy|Deployment and operations|Prepare a deployment rehearsal with config, a health endpoint and a database migration.|Describe the rollout order, connection budget, a smoke test and a way to recover from a failed release.`,
  );
  add(
    "design",
    "LLD foundations",
    1,
    "lld-fundamentals",
    "recall",
    [],
    `
lld-objects|Objects, interfaces and UML|Draw the objects for a booking, a seat and a payment attempt. Which object owns each state transition?|Label multiplicities, identity, lifetime, associations and boundaries. Explain the invariant in plain language.
lld-solid|SOLID, abstraction and injection|Replace a hard-coded pricing rule with a pluggable policy. Which dependency should the caller supply?|Demonstrate two policies behind one contract. Verify the caller with a test double.
lld-patterns|Patterns and composition|A vending machine changes what it accepts after payment. When is a state object more useful than a switch?|Show one transition and one invalid action in both designs. Name the extension that justifies the extra objects.
lld-testing|Machine coding and maintainability|Implement a small interface with one successful and two rejected operations. Change one requirement.|Test observable behavior. Explain what changed in your implementation and what stayed stable for callers.`,
  );
  add(
    "design",
    "HLD foundations",
    1,
    "hld-fundamentals",
    "recall",
    [],
    `
hld-api|Client-server systems and REST APIs|Sketch a public booking API. What happens from the tap on a phone to the database commit?|Define resources, methods, responses and stable IDs. Distinguish the gateway and load balancer.
hld-storage|Storage, indexing and access patterns|Choose a store and indexes for orders queried by order ID and by customer history.|Start with query shapes and transaction needs. Compare a relational design with a key-based alternative.
hld-capacity|Scale, latency and capacity|Size a service with 1M daily users, 5 reads per user and a peak ten times the daily average.|Compute average and peak requests per second. Identify which assumption would change the design.`,
  );
  add(
    "design",
    "Distributed design",
    3,
    "hld-fundamentals",
    "recall",
    ["hld-api", "hld-storage", "hld-capacity"],
    `
hld-cache|Caching, load balancing and Redis|A hot product page overwhelms the database on cache expiry. Walk through reads and updates.|Discuss cache keys, expiry jitter, request coalescing and where staleness is acceptable.
hld-replicas|Replication, sharding and consistent hashing|A write-heavy collection no longer fits on one node. How will you distribute and move records?|Distinguish replicas from partitions, choose a shard key and discuss hot keys and rebalance cost.
hld-queue|Microservices, message queues and Kafka|A worker sends a notification, then crashes before acknowledging the message. What happens next?|Trace at-least-once delivery, an idempotency boundary, ordering needs and consumer lag.
hld-failure|CAP, fault tolerance and observability|A network partition separates two writers to seat inventory. State which operations can continue.|Define the safety invariant, availability choice during partition, reconciliation path and a measurable alert.
hld-limits|Rate limiting and overload|Traffic briefly grows tenfold. How much burst do you admit and which calls are shed?|Specify the limit, bucket scope, rejection response, dashboards, and fallback if the counter is unavailable.`,
  );
  add(
    "design",
    "Machine coding",
    2,
    "lld-fundamentals",
    "lld",
    ["lld-objects", "lld-testing"],
    `
lab-parking|Parking lot|Model issuing tickets, assigning compatible bays and pricing a stay.|Exercise a full lot, duplicate exit and a price-policy change. Explain concurrent claims on the last bay.|parking-lot
lab-elevator|Elevator|Assign floor calls across two cars and simulate the movement one step at a time.|Trace requests in opposite directions and explain starvation prevention.|elevator
lab-booking|BookMyShow|Hold a group of seats, expire the hold and confirm a booking after payment.|Test all-or-nothing allocation and late payment. Define ownership of a hold.|ticketmaster
lab-splitwise|Splitwise|Implement equal and exact splits for a small group and settle one balance.|Handle rounding in minor units, duplicate expense requests and a member leaving.|splitwise
lab-atm|ATM|Model a withdrawal with a bank authorizer, a cash cassette and a dispenser. Decide when a withdrawal is final.|Test insufficient notes, authorization timeout, and a dispense failure after approval. Keep physical and account state distinct.
lab-library|Library management|Separate a book title from its lendable copies. Implement checkout, return and a reservation queue.|Test two borrowers requesting the same last copy and a returned copy with a waiting reservation.
lab-food|Food ordering|Implement a cart, checkout, restaurant acceptance and cancellation. Snapshot the order price.|Test menu changes after checkout, duplicate placement and cancellation after preparation begins.
lab-ride|Ride booking|Model request, driver acceptance, pickup, trip completion and cancellation.|Test two drivers accepting one trip, duplicate completion and a cancellation boundary.|uber
lab-vending|Vending machine|Implement coin insertion, selection, dispensing and cancellation as explicit state transitions.|Test unavailable change, invalid selections and a refund after a failed dispense.|vending-machine
lab-logging|Logging framework|Implement level filtering and two interchangeable sinks.|Test ordering and a slow or failing sink. Explain the behavior when a bounded buffer fills.|logging-framework
lab-files|File system|Model directories and files and implement move and path resolution.|Test invalid parents, duplicate names and moves into a descendant directory.|file-system
lab-games|Board games|Implement legal move generation for one chess piece or a deterministic turn engine for Snake and Ladder.|Specify board boundaries, invalid moves and who advances the turn.|chess-snake-ladder`,
  );
  add(
    "design",
    "Architecture cases",
    2,
    "hld-fundamentals",
    "hld",
    ["hld-api", "hld-storage", "hld-capacity"],
    `
case-url|URL shortener|Design link creation and redirects under a read-heavy workload.|Justify the ID strategy, collision handling, cache policy and expiry semantics.|url-shortener
case-notify|Notification system|Design delivery to email, push and SMS with per-user preferences.|Handle retries, opt-outs, idempotency and provider failures.|notification-system`,
  );
  add(
    "design",
    "Architecture cases",
    4,
    "hld-fundamentals",
    "hld",
    ["hld-cache", "hld-queue", "hld-failure"],
    `
case-chat|WhatsApp|Design sending a message to a conversation with multiple devices and offline recipients.|Define ordering scope, durable acknowledgements and reconnect behavior.|whatsapp
case-instagram|Instagram|Design publishing a photo and serving a home feed. Include a private-account change.|Estimate media storage and feed fan-out. Explain how delayed fan-out preserves access checks.|news-feed
case-video|YouTube|Design video upload, transcoding and adaptive playback.|Handle partially processed media, regional popularity and failed transcodes.|youtube
case-netflix|Netflix|Design on-demand playback for a licensed catalogue with regional availability.|Define entitlement, manifest selection, CDN placement and recovery when a region loses capacity.|youtube
case-uber|Uber|Design driver location updates, matching and a ride assignment.|Explain geographic indexing, stale locations and how one driver receives at most one active assignment.|uber
case-limit|Distributed rate limiter|Enforce limits for multiple tenants across service instances.|Compare burst behavior, cross-region coordination, and the fallback on store failure.|rate-limiter
case-shop|E-commerce platform|Design checkout from a cart snapshot through inventory reservation, payment and order confirmation.|Trace stock contention, duplicate checkout, late payment and abandoned reservations.|ticketmaster
case-cache|Distributed cache|Scale a cache beyond a single node and add capacity while it is serving reads.|Explain partition assignment, hot keys and what changes during node failure.|distributed-cache
case-pubsub|Pub-sub system|Build durable delivery with consumer groups and replay.|Define acknowledgement, message order and retention when consumers lag.|pub-sub
case-wallet|Payment system|Design an auditable wallet transfer with retries and uncertain provider responses.|State the money invariant and trace an unknown payment through reconciliation.|payment-system
case-topk|Top K and leaderboard|Return a top list over a moving time window from a stream of updates.|Distinguish merging counts across time from merging ranks across disjoint key partitions.|top-k
case-crawl|Web crawler|Schedule URL discovery and fetching under per-host limits.|Address deduplication, retries, host fairness and freshness.|web-crawler`,
  );
  window.LearningUnits = units;
})();

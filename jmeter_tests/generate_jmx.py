#!/usr/bin/env python3
"""Generate JMeter .jmx test plan for SQA Backend"""
import xml.etree.ElementTree as ET
from xml.dom import minidom

def el(tag, **attrs):
    e = ET.Element(tag)
    for k,v in attrs.items():
        e.set(k.replace('_',''), str(v))
    return e

def prop(name, val, tag="stringProp"):
    p = ET.Element(tag)
    p.set("name", name)
    p.text = str(val)
    return p

def bool_prop(name, val):
    return prop(name, "true" if val else "false", "boolProp")

def int_prop(name, val):
    return prop(name, val, "intProp")

def long_prop(name, val):
    return prop(name, val, "longProp")

def make_http_sampler(name, domain, port, protocol, path, method, body="", content_type="application/json"):
    s = el("HTTPSamplerProxy", guiclass="HttpTestSampleGui", testclass="HTTPSamplerProxy", testname=name, enabled="true")
    if body:
        args = el("elementProp", name="HTTPsampler.Arguments", elementType="Arguments")
        coll = el("collectionProp", name="Arguments.arguments")
        arg = el("elementProp", name="", elementType="HTTPArgument")
        arg.append(bool_prop("HTTPArgument.always_encode", False))
        arg.append(prop("Argument.value", body))
        arg.append(prop("Argument.metadata", "="))
        arg.append(bool_prop("HTTPArgument.use_equals", True))
        coll.append(arg)
        args.append(coll)
        s.append(args)
    else:
        args = el("elementProp", name="HTTPsampler.Arguments", elementType="Arguments")
        coll = el("collectionProp", name="Arguments.arguments")
        args.append(coll)
        s.append(args)
    s.append(prop("HTTPSampler.domain", domain))
    s.append(prop("HTTPSampler.port", port))
    s.append(prop("HTTPSampler.protocol", protocol))
    s.append(prop("HTTPSampler.path", path))
    s.append(prop("HTTPSampler.method", method))
    s.append(bool_prop("HTTPSampler.follow_redirects", True))
    s.append(bool_prop("HTTPSampler.use_keepalive", True))
    s.append(bool_prop("HTTPSampler.postBodyRaw", bool(body)))
    s.append(prop("HTTPSampler.contentEncoding", "UTF-8"))
    return s

def make_header_manager(name, headers):
    hm = el("HeaderManager", guiclass="HeaderPanel", testclass="HeaderManager", testname=name, enabled="true")
    coll = el("collectionProp", name="HeaderManager.headers")
    for k,v in headers.items():
        ep = el("elementProp", name="", elementType="Header")
        ep.append(prop("Header.name", k))
        ep.append(prop("Header.value", v))
        coll.append(ep)
    hm.append(coll)
    return hm

def make_json_extractor(name, varname, jsonpath):
    e = el("JSONPostProcessor", guiclass="JSONPostProcessorGui", testclass="JSONPostProcessor", testname=name, enabled="true")
    e.append(prop("JSONPostProcessor.referenceNames", varname))
    e.append(prop("JSONPostProcessor.jsonPathExprs", jsonpath))
    e.append(prop("JSONPostProcessor.match_numbers", "1"))
    return e

def make_response_assertion(name, code):
    a = el("ResponseAssertion", guiclass="AssertionGui", testclass="ResponseAssertion", testname=name, enabled="true")
    coll = el("collectionProp", name="Asserion.test_strings")
    p = prop("", str(code))
    coll.append(p)
    a.append(coll)
    a.append(prop("Assertion.custom_message", ""))
    a.append(prop("Assertion.test_field", "Assertion.response_code"))
    a.append(int_prop("Assertion.test_type", 8))
    return a

def make_duration_assertion(name, ms):
    a = el("DurationAssertion", guiclass="DurationAssertionGui", testclass="DurationAssertion", testname=name, enabled="true")
    a.append(prop("DurationAssertion.duration", str(ms)))
    return a

def make_thread_group(name, threads, rampup, loops, testname_prefix=""):
    tg = el("ThreadGroup", guiclass="ThreadGroupGui", testclass="ThreadGroup", testname=name, enabled="true")
    tg.append(prop("ThreadGroup.on_sample_error", "continue"))
    lc = el("elementProp", name="ThreadGroup.main_controller", elementType="LoopController")
    lc.append(bool_prop("LoopController.continue_forever", False))
    lc.append(prop("LoopController.loops", str(loops)))
    tg.append(lc)
    tg.append(prop("ThreadGroup.num_threads", str(threads)))
    tg.append(prop("ThreadGroup.ramp_time", str(rampup)))
    tg.append(bool_prop("ThreadGroup.scheduler", False))
    tg.append(prop("ThreadGroup.duration", ""))
    tg.append(prop("ThreadGroup.delay", ""))
    tg.append(bool_prop("ThreadGroup.same_user_on_next_iteration", True))
    return tg

def add_login_and_extract(tree, domain, port, protocol):
    """Add login sampler + JSON extractor for token"""
    login = make_http_sampler(
        "Login - Get Token", domain, port, protocol,
        "/auth/login", "POST",
        '{"email":"admin@example.com","password":"admin123"}'
    )
    tree.append(login)
    ht = el("hashTree")
    ht.append(make_json_extractor("Extract Token", "token", "$.data.token"))
    ht.append(el("hashTree"))
    ht.append(make_response_assertion("Assert Login 200", "200"))
    ht.append(el("hashTree"))
    tree.append(ht)
    # Add header manager with token
    hm = make_header_manager("Auth Header", {
        "Content-Type": "application/json",
        "Authorization": "Bearer ${token}"
    })
    tree.append(hm)
    tree.append(el("hashTree"))

def add_sampler_with_assertions(tree, name, path, method, expected_code="200", body="", duration_ms=2000, domain="localhost", port="3000", protocol="http"):
    s = make_http_sampler(name, domain, port, protocol, path, method, body)
    tree.append(s)
    ht = el("hashTree")
    ht.append(make_response_assertion(f"Assert {expected_code}", expected_code))
    ht.append(el("hashTree"))
    ht.append(make_duration_assertion("Assert Duration", duration_ms))
    ht.append(el("hashTree"))
    tree.append(ht)

def build_test_plan():
    root = el("jmeterTestPlan", version="1.2", properties="5.0", jmeter="5.6.3")
    
    # Test Plan
    tp = el("TestPlan", guiclass="TestPlanGui", testclass="TestPlan", testname="SQA Performance Test Plan", enabled="true")
    tp.append(prop("TestPlan.comments", ""))
    tp.append(bool_prop("TestPlan.functional_mode", False))
    tp.append(bool_prop("TestPlan.serialize_threadgroups", False))
    args = el("elementProp", name="TestPlan.user_defined_variables", elementType="Arguments")
    coll = el("collectionProp", name="Arguments.arguments")
    args.append(coll)
    tp.append(args)
    # JMeter requires: jmeterTestPlan > hashTree > [TestPlan, hashTree]
    root_tree = el("hashTree")
    root_tree.append(tp)
    
    tp_tree = el("hashTree")
    
    D, P, PR = "localhost", "3000", "http"
    
    # ===== TG1: Auth Load Test (JM-AUTH-01, JM-AUTH-02, JM-AUTH-03) =====
    tg1 = make_thread_group("TG1: Auth - Load Test (JM-AUTH-01)", 50, 10, 5)
    tp_tree.append(tg1)
    tg1_tree = el("hashTree")
    # Content-Type header (no auth needed for login)
    tg1_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg1_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg1_tree, "POST /auth/login", "/auth/login", "POST", "200",
        '{"email":"admin@example.com","password":"admin123"}', 2000, D, P, PR)
    tp_tree.append(tg1_tree)
    
    # TG2: Auth Stress Test (JM-AUTH-02)
    tg2 = make_thread_group("TG2: Auth - Stress Test (JM-AUTH-02)", 200, 30, 3)
    tp_tree.append(tg2)
    tg2_tree = el("hashTree")
    tg2_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg2_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg2_tree, "POST /auth/login (Stress)", "/auth/login", "POST", "200",
        '{"email":"admin@example.com","password":"admin123"}', 5000, D, P, PR)
    tp_tree.append(tg2_tree)
    
    # TG3: Auth Invalid (JM-AUTH-03)
    tg3 = make_thread_group("TG3: Auth - Invalid Credentials (JM-AUTH-03)", 50, 10, 3)
    tp_tree.append(tg3)
    tg3_tree = el("hashTree")
    tg3_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg3_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg3_tree, "POST /auth/login (Wrong Pass)", "/auth/login", "POST", "401",
        '{"email":"admin@example.com","password":"wrongpassword"}', 2000, D, P, PR)
    tp_tree.append(tg3_tree)
    
    # ===== TG4: Users Load Test (JM-USER-01, JM-USER-02) =====
    tg4 = make_thread_group("TG4: Users - Load Test (JM-USER-01/02)", 50, 10, 5)
    tp_tree.append(tg4)
    tg4_tree = el("hashTree")
    add_login_and_extract(tg4_tree, D, P, PR)
    add_sampler_with_assertions(tg4_tree, "GET /users (All)", "/users", "GET", "200", "", 2000, D, P, PR)
    add_sampler_with_assertions(tg4_tree, "GET /users/2 (By ID)", "/users/2", "GET", "200", "", 1500, D, P, PR)
    tp_tree.append(tg4_tree)
    
    # ===== TG5: Subjects Load Test (JM-SUBJ-01) =====
    tg5 = make_thread_group("TG5: Subjects - Load Test (JM-SUBJ-01)", 100, 10, 5)
    tp_tree.append(tg5)
    tg5_tree = el("hashTree")
    tg5_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg5_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg5_tree, "GET /subjects", "/subjects", "GET", "200", "", 1000, D, P, PR)
    tp_tree.append(tg5_tree)
    
    # TG6: Subjects Stress Test (JM-SUBJ-02)
    tg6 = make_thread_group("TG6: Subjects - Stress Test (JM-SUBJ-02)", 300, 15, 3)
    tp_tree.append(tg6)
    tg6_tree = el("hashTree")
    tg6_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg6_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg6_tree, "GET /subjects (Stress)", "/subjects", "GET", "200", "", 5000, D, P, PR)
    tp_tree.append(tg6_tree)
    
    # ===== TG7: Flashcards Load Test (JM-FC-01/02/03) =====
    tg7 = make_thread_group("TG7: Flashcards - Load Test (JM-FC-01/02/03)", 50, 10, 5)
    tp_tree.append(tg7)
    tg7_tree = el("hashTree")
    add_login_and_extract(tg7_tree, D, P, PR)
    add_sampler_with_assertions(tg7_tree, "GET /flashcards/decks", "/flashcards/decks", "GET", "200", "", 2000, D, P, PR)
    add_sampler_with_assertions(tg7_tree, "GET /flashcards/decks/1", "/flashcards/decks/1", "GET", "200", "", 2000, D, P, PR)
    add_sampler_with_assertions(tg7_tree, "GET /flashcards/quiz/1", "/flashcards/quiz/1", "GET", "200", "", 2000, D, P, PR)
    tp_tree.append(tg7_tree)
    
    # ===== TG8: Exams Load Test (JM-EXAM-01/02/03) =====
    tg8 = make_thread_group("TG8: Exams - Load Test (JM-EXAM-01/02/03)", 50, 10, 5)
    tp_tree.append(tg8)
    tg8_tree = el("hashTree")
    # GET /exams is public
    tg8_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg8_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg8_tree, "GET /exams (Public)", "/exams", "GET", "200", "", 1500, D, P, PR)
    # Authenticated endpoints
    add_login_and_extract(tg8_tree, D, P, PR)
    add_sampler_with_assertions(tg8_tree, "GET /exams/1", "/exams/1", "GET", "200", "", 2000, D, P, PR)
    add_sampler_with_assertions(tg8_tree, "GET /exams/schedule", "/exams/schedule", "GET", "200", "", 2000, D, P, PR)
    tp_tree.append(tg8_tree)
    
    # ===== TG9: Banks Load Test (JM-BANK-01/02) =====
    tg9 = make_thread_group("TG9: Banks - Load Test (JM-BANK-01/02)", 50, 10, 5)
    tp_tree.append(tg9)
    tg9_tree = el("hashTree")
    tg9_tree.append(make_header_manager("Content-Type Header", {"Content-Type": "application/json"}))
    tg9_tree.append(el("hashTree"))
    add_sampler_with_assertions(tg9_tree, "GET /banks (Public)", "/banks", "GET", "200", "", 1500, D, P, PR)
    add_login_and_extract(tg9_tree, D, P, PR)
    add_sampler_with_assertions(tg9_tree, "GET /banks/1", "/banks/1", "GET", "200", "", 2000, D, P, PR)
    tp_tree.append(tg9_tree)
    
    # ===== TG10: Dashboard Load Test (JM-DASH-01/02) =====
    tg10 = make_thread_group("TG10: Dashboard - Load Test (JM-DASH-01/02)", 20, 10, 3)
    tp_tree.append(tg10)
    tg10_tree = el("hashTree")
    add_login_and_extract(tg10_tree, D, P, PR)
    add_sampler_with_assertions(tg10_tree, "GET /dashboard/card", "/dashboard/card", "GET", "200", "", 3000, D, P, PR)
    add_sampler_with_assertions(tg10_tree, "GET /dashboard/line", "/dashboard/line", "GET", "200", "", 3000, D, P, PR)
    add_sampler_with_assertions(tg10_tree, "GET /dashboard/active-users", "/dashboard/active-users", "GET", "200", "", 3000, D, P, PR)
    add_sampler_with_assertions(tg10_tree, "GET /dashboard/pie", "/dashboard/pie", "GET", "200", "", 3000, D, P, PR)
    add_sampler_with_assertions(tg10_tree, "GET /dashboard/table", "/dashboard/table", "GET", "200", "", 3000, D, P, PR)
    tp_tree.append(tg10_tree)
    
    # ===== Global Listeners =====
    # Summary Report
    sr = el("ResultCollector", guiclass="SummaryReport", testclass="ResultCollector", testname="Summary Report", enabled="true")
    sr.append(bool_prop("ResultCollector.error_logging", False))
    sr.append(prop("filename", ""))
    tp_tree.append(sr)
    tp_tree.append(el("hashTree"))
    
    # Aggregate Report
    ar = el("ResultCollector", guiclass="StatVisualizer", testclass="ResultCollector", testname="Aggregate Report", enabled="true")
    ar.append(bool_prop("ResultCollector.error_logging", False))
    ar.append(prop("filename", ""))
    tp_tree.append(ar)
    tp_tree.append(el("hashTree"))
    
    # View Results Tree
    vrt = el("ResultCollector", guiclass="ViewResultsFullVisualizer", testclass="ResultCollector", testname="View Results Tree", enabled="true")
    vrt.append(bool_prop("ResultCollector.error_logging", False))
    vrt.append(prop("filename", ""))
    tp_tree.append(vrt)
    tp_tree.append(el("hashTree"))
    
    root_tree.append(tp_tree)
    root.append(root_tree)
    
    # Pretty print
    xml_str = ET.tostring(root, encoding='unicode')
    xml_str = '<?xml version="1.0" encoding="UTF-8"?>\n' + xml_str
    dom = minidom.parseString(xml_str)
    return dom.toprettyxml(indent="  ", encoding=None)

if __name__ == "__main__":
    output = build_test_plan()
    # Remove extra xml declaration from toprettyxml
    lines = output.split('\n')
    if lines[0].startswith('<?xml'):
        lines = lines[1:]
    result = '<?xml version="1.0" encoding="UTF-8"?>\n' + '\n'.join(lines)
    
    with open("/home/phat/Documents/sqa/jmeter_tests/SQA_Load_Test.jmx", "w") as f:
        f.write(result)
    print("Generated SQA_Load_Test.jmx successfully!")
